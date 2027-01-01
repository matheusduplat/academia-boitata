/** Antes de o jogo abrir: decide se vale o progresso da conta ou o que ficou neste navegador. */
import type { StorageValue } from 'zustand/middleware'
import { chaveDaConta, contaDaAba, marcaAtual, marcar, pedir } from './conta'
import { chaveDoJogo, jogadores, SEM_NOME } from './jogador'
import { abrir, guardarAoLado, type Salvo } from './salvamento'

interface DaConta { revisao: number; envio: string; versao: number; ha: number; salvaHa: number; estado: Salvo | null }
export interface Opcao { chave: string; titulo: string; quando: number; salvo: Salvo; usar: () => void }
export type Preparo = { tipo: 'pronto' | 'sem-conexao' | 'sessao' | 'sem-espaco' } | { tipo: 'escolher'; opcoes: Opcao[]; /** Nenhuma delas: começa do zero. */ doZero: (() => void) | null }

/** Abaixo disto, o que não chegou a ser enviado não vale uma pergunta: fica o que foi jogado depois, em outro aparelho. */
const POUCO = 2 * 60_000
/** Progressos só com nome que já foram para alguma conta. */
const LEVADOS = 'academia-boitata-levados'

const levados = (): string[] => { try { const l: unknown = JSON.parse(localStorage.getItem(LEVADOS) ?? '[]'); return Array.isArray(l) ? l.filter((c) => typeof c === 'string') : [] } catch { return [] } }

/** Progressos de antes das contas que estão neste navegador. */
export function semConta(): { chave: string; nome: string; texto: string; salvo: StorageValue<Salvo> }[] {
  const ja = levados()
  return [...jogadores().map((nome) => ({ nome, chave: chaveDoJogo(nome) })), { nome: 'sem nome', chave: SEM_NOME }].flatMap(({ nome, chave }) => {
    const texto = ja.includes(chave) ? null : localStorage.getItem(chave)
    const salvo = texto === null ? null : abrir(texto)
    return texto !== null && salvo ? [{ chave, nome, texto, salvo }] : []
  })
}

export async function preparar(): Promise<Preparo> {
  const chave = chaveDaConta()!
  const texto = localStorage.getItem(chave)
  const local = texto === null ? null : abrir(texto)
  let r: DaConta
  try {
    const resposta = await pedir('/partida/abrir', { conta: contaDaAba()!.id })
    if (resposta.status === 401) return { tipo: 'sessao' }
    if (!resposta.ok) throw new Error(String(resposta.status))
    r = await resposta.json() as DaConta
  } catch { return { tipo: local ? 'pronto' : 'sem-conexao' } }

  const m = marcaAtual()
  const daqui = r.envio === m.envio || m.pendentes.includes(r.envio)
  const falta = m.desde !== null
  const base = { revisao: r.revisao, envio: r.envio, pendentes: [] }
  /** Continua o que está aqui; o que falta é enviado com o jogo aberto. */
  const manter = (troca: boolean) => marcar({ ...base, ...(troca && { troca: true, desde: m.desde ?? Date.now() }) })
  const baixar = () => {
    if (!r.estado) localStorage.removeItem(chave)
    // O tempo fora é contado pelo relógio do servidor.
    else localStorage.setItem(chave, JSON.stringify({ version: r.versao, state: { ...r.estado, jogo: { ...r.estado.jogo, ultimaVez: Date.now() - r.ha } } }))
    marcar({ ...base, desde: null, troca: false, apagar: false })
  }

  try {
    if (texto !== null && !local) guardarAoLado(chave, texto)
    const nova = semConta().filter((s) => !m.vistos.includes(s.chave))
    // A revisão sempre sobe ao abrir. Se não subiu, o banco voltou no tempo, e o que está aqui pode ser o mais novo.
    const voltou = m.revisao > 0 && r.revisao <= m.revisao
    const disputa = local !== null && (voltou || (falta && !daqui && (m.troca || local.state.jogo.ultimaVez - m.desde! >= POUCO)))
    const continua = !voltou && falta && daqui && (local !== null || m.apagar)
    if (!nova.length && !disputa) {
      if (continua) manter(false)
      else baixar()
      return { tipo: 'pronto' }
    }

    const opcoes: Opcao[] = []
    if (!continua && r.estado) opcoes.push({ chave: 'conta', titulo: 'Da sua conta', quando: Date.now() - r.salvaHa, salvo: r.estado, usar: baixar })
    if (local && (continua || disputa)) opcoes.push({ chave: 'aqui', titulo: disputa ? 'Guardado neste aparelho' : 'Da sua conta', quando: local.state.jogo.ultimaVez, salvo: local.state, usar: () => manter(disputa) })
    const vazia = opcoes.length === 0
    for (const s of nova) opcoes.push({ chave: s.chave, titulo: `Neste navegador: ${s.nome}`, quando: s.salvo.state.jogo.ultimaVez, salvo: s.salvo.state, usar: () => {
      // Com a versão que já tinha: é o jogo que sabe completar o que falta nas antigas.
      localStorage.setItem(chave, s.texto)
      localStorage.setItem(LEVADOS, JSON.stringify([...levados(), s.chave]))
      marcar({ ...base, troca: true, apagar: false, desde: Date.now() })
    } })
    const vistos = () => marcar({ vistos: [...new Set([...marcaAtual().vistos, ...nova.map((s) => s.chave)])] })
    return {
      tipo: 'escolher',
      opcoes: opcoes.map((o) => ({ ...o, usar: () => { o.usar(); vistos() } })),
      doZero: vazia ? () => { baixar(); vistos() } : null,
    }
  } catch { return { tipo: 'sem-espaco' } }
}

/** Mostra de novo a escolha com os progressos que estão só neste navegador. */
export function trazerDeNovo() {
  marcar({ vistos: [] })
  location.reload()
}
export const podeTrazer = () => contaDaAba() !== null && semConta().length > 0
