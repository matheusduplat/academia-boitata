import { chaveDaConta, contaDaAba } from './conta'

/** Quem está jogando neste navegador. Sem conta, o nome só separa um progresso do outro. */
const ATUAL = 'academia-boitata-jogador'
const NOMES = 'academia-boitata-nomes'
/** Progresso de antes de existir a escolha de nome; passa para o primeiro que entrar. */
const ANTIGO = 'academia-boitata'
export const SEM_NOME = ANTIGO

export const NOME_MINIMO = 2
export const NOME_MAXIMO = 16

export const limparNome = (nome: string) => nome.normalize('NFC').replace(/\s+/g, ' ').replace(/[\p{C}\u115f\u1160\u3164\uffa0]/gu, '').trim().slice(0, NOME_MAXIMO)
const igual = (a: string, b: string) => a.toLocaleLowerCase('pt-BR') === b.toLocaleLowerCase('pt-BR')
export const chaveDoJogo = (nome: string) => `${ANTIGO}:${nome.toLocaleLowerCase('pt-BR')}`

let daAba: string | null = null
/** Quem joga nesta aba. Vale o primeiro nome lido: outra aba pode entrar com outro jogador enquanto esta continua aberta. */
export const jogadorDaAba = () => contaDaAba()?.nome ?? (daAba ??= localStorage.getItem(ATUAL))
/** Onde fica o progresso de quem joga nesta aba. */
export const chaveDaAba = () => chaveDaConta() ?? chaveDoJogo(jogadorDaAba() ?? '')

/** Recarrega e volta ao jogador desta aba, mesmo que outra tenha trocado. */
export function recarregar() {
  try { if (daAba !== null) localStorage.setItem(ATUAL, daAba) } catch {
    // Sem conseguir gravar o nome, é melhor perguntar do que abrir o progresso de outra pessoa.
    localStorage.removeItem(ATUAL)
  }
  location.reload()
}

export const temProgressoSemNome = () => localStorage.getItem(ANTIGO) !== null

export function jogadores(): string[] {
  try {
    const lista: unknown = JSON.parse(localStorage.getItem(NOMES) ?? '[]')
    return Array.isArray(lista) ? lista.filter((n) => typeof n === 'string') : []
  } catch { return [] }
}

/** Entra com o nome, continuando o progresso dele se já existir. Falha se o navegador não deixar salvar. */
export function entrar(digitado: string): boolean {
  const nome = jogadores().find((n) => igual(n, limparNome(digitado))) ?? limparNome(digitado)
  if (nome.length < NOME_MINIMO) return false
  try {
    const antigo = localStorage.getItem(ANTIGO)
    if (antigo !== null && localStorage.getItem(chaveDoJogo(nome)) === null) {
      localStorage.setItem(chaveDoJogo(nome), antigo)
      localStorage.removeItem(ANTIGO)
    }
    localStorage.setItem(NOMES, JSON.stringify([nome, ...jogadores().filter((n) => !igual(n, nome))]))
    localStorage.setItem(ATUAL, nome)
    daAba = nome
    return true
  } catch { return false }
}

/** Volta para a tela do nome. O progresso fica guardado. */
export function sair() {
  localStorage.removeItem(ATUAL)
  location.reload()
}
