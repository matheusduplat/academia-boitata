/** Lê e grava o progresso no navegador sem nunca perder o que já estava lá. */
import { partidaCompleta, partidaValida, type EstadoJogo } from '@boitata/combate'
import { create } from 'zustand'
import type { PersistStorage, StorageValue } from 'zustand/middleware'
import { avisar } from '@/utility/avisos'
import { congelarMarca, marcarTroca } from './conta'
import { recarregar } from './jogador'

export interface Salvo { jogo: EstadoJogo; andarEscolhido: number | null; guia: boolean }

const TAMANHO_MAXIMO = 5 * 1024 * 1024
const COPIAS = ['copia', 'copia-2', 'copia-3']

/** Liga quando outra aba assume o mesmo progresso; só recarregar desliga. */
export const useOutraAba = create(() => ({ aberta: false }))

let chaveAberta: string | null = null
/** O último texto que esta aba leu ou gravou. */
let ultimo: string | null = null
let parado = false
/** O progresso que não abriu continua na chave do jogo, porque não coube em nenhuma cópia. */
let ilegivelSemCopia = false
let avisouFalha = false

// No alto, porque embaixo cobriria o botão de começar e o da Soneca.
const avisarNoAlto = (titulo: string, description: string) => avisar.erro(titulo, { description, duration: 15_000, alto: true })

/** Null quando o texto não é uma partida que dê para jogar. */
export function abrir(texto: string): StorageValue<Salvo> | null {
  try {
    const { state, version } = JSON.parse(texto)
    if (!partidaValida(state?.jogo)) return null
    // Só o que é do progresso: um arquivo de fora não pode trocar outras partes do jogo.
    const { jogo, andarEscolhido, guia } = state
    return {
      // A versão 0 faz o jogo completar o que falta.
      version: typeof version === 'number' && partidaCompleta(jogo) ? version : 0,
      state: { jogo, andarEscolhido: Number.isFinite(andarEscolhido) ? andarEscolhido : null, guia: guia !== false },
    }
  } catch { return null }
}

export function guardarAoLado(chave: string, texto: string): boolean {
  for (const nome of COPIAS) {
    const vaga = `${chave}:${nome}`
    const antes = localStorage.getItem(vaga)
    if (antes === texto) return true
    if (antes !== null) continue
    try { localStorage.setItem(vaga, texto); return true } catch {
      // Sem espaço para os dois: a cópia fica no lugar do original.
      localStorage.removeItem(chave)
      try { localStorage.setItem(vaga, texto); return true } catch { localStorage.setItem(chave, texto); return false }
    }
  }
  return false
}

/** Chamado antes de trocar um progresso que não abre por uma partida nova. */
export function preservar(chave: string) {
  const texto = localStorage.getItem(chave)
  if (texto === null) return
  if (guardarAoLado(chave, texto)) avisarNoAlto('Não deu para abrir seu progresso', 'Guardamos uma cópia neste navegador. Você vai começar uma partida nova.')
  else {
    // Sem lugar para a cópia, melhor não salvar a partida nova do que apagar a antiga.
    parado = ilegivelSemCopia = true
    avisarNoAlto('Não deu para abrir seu progresso', 'Ele continua guardado, e por isso esta partida nova não será salva. Para começar de novo, use Apagar progresso nos Ajustes.')
  }
}

/** O jogador escolheu apagar o progresso: a partida nova pode ocupar o lugar. */
export const liberarGravacao = () => { parado = ilegivelSemCopia = false }

/** A partida continua em outro lugar: nada mais é gravado até recarregar. */
export const pararDeSalvar = () => { parado = true }

/** Restaurar trocaria também um progresso ilegível, do qual não há cópia. */
export const trocaIlegivel = () => ilegivelSemCopia

function pararPorOutraAba() {
  parado = true
  useOutraAba.setState({ aberta: true })
}
addEventListener('storage', (e) => {
  // Se a outra aba gravou o mesmo que esta já tem, nada mudou.
  if (e.key !== null && e.key === chaveAberta && e.newValue !== null && e.newValue !== ultimo) pararPorOutraAba()
})

/** O estado é null enquanto não há partida: a pessoa ainda escolhe o professor, e nada é gravado. */
export const armazem: PersistStorage<Salvo | null> = {
  getItem: (chave) => {
    chaveAberta = chave
    ultimo = localStorage.getItem(chave)
    if (ultimo === null) return null
    const salvo = abrir(ultimo)
    if (!salvo) preservar(chave)
    return salvo
  },
  setItem: (chave, valor) => {
    if (parado || !valor.state) return
    const texto = JSON.stringify(valor)
    if (texto === ultimo) return
    // Uma página que o navegador deixou congelada não recebe o aviso da outra aba; aqui ela percebe.
    const guardado = localStorage.getItem(chave)
    if (guardado !== null && guardado !== ultimo) return pararPorOutraAba()
    try {
      localStorage.setItem(chave, texto)
      ultimo = texto
      avisouFalha = false
    } catch {
      if (avisouFalha) return
      avisouFalha = true
      avisarNoAlto('O navegador não está salvando seu progresso', 'Pode faltar espaço. Abra os Ajustes e guarde uma cópia em arquivo para não perder o que ganhou.')
    }
  },
  removeItem: (chave) => {
    localStorage.removeItem(chave)
    ultimo = null
  },
}

/** Null quando o arquivo não é uma cópia do jogo. */
export const lerCopia = async (arquivo: File) => (arquivo.size > TAMANHO_MAXIMO ? null : abrir(await arquivo.text().catch(() => '')))

/** Troca o progresso atual pelo da cópia e recarrega. O tempo em que ela ficou guardada não vira Modo Soneca. */
export function restaurar({ version, state }: StorageValue<Salvo>) {
  try {
    localStorage.setItem(chaveAberta!, JSON.stringify({ version, state: { ...state, jogo: { ...state.jogo, ultimaVez: Date.now() } } }))
  } catch {
    avisarNoAlto('Não deu para restaurar a cópia', 'O navegador está sem espaço. Seu progresso atual continua como estava.')
    return
  }
  marcarTroca()
  // A resposta de um envio antigo diria que tudo foi salvo, e a cópia se perderia ao recarregar.
  congelarMarca()
  // Nada desta partida pode ser gravado por cima até a página recarregar.
  parado = true
  recarregar()
}
