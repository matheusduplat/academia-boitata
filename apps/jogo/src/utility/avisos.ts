import { create } from 'zustand'

/** O desenho ao lado do aviso. */
export type IconeDoAviso = 'sino' | 'certo' | 'erro' | 'meta' | 'pessoa' | 'luta' | 'ouro' | 'magia' | 'item'
interface Opcoes {
  description?: string
  /** Em milissegundos. */
  duration?: number
  action?: { label: string; onClick: () => void }
  /** No alto da tela, quando embaixo há um botão que não pode ser coberto. */
  alto?: boolean
  icone?: IconeDoAviso
}
export interface Aviso extends Opcoes { id: number; titulo: string; icone: IconeDoAviso; duration: number }

/** Mais que isto cobriria a tela; os mais antigos dão lugar. */
const MAXIMO = 3
let proximo = 1
export const useAvisos = create<{ lista: Aviso[] }>(() => ({ lista: [] }))
export const fecharAviso = (id: number) => useAvisos.setState((s) => ({ lista: s.lista.filter((a) => a.id !== id) }))

const mostrar = (padrao: IconeDoAviso) => (titulo: string, { icone = padrao, duration = 5000, ...resto }: Opcoes = {}) =>
  // O mesmo aviso de novo toma o lugar do anterior, em vez de encher a tela; o que tem botão fica, porque cada um desfaz uma coisa.
  useAvisos.setState((s) => ({ lista: [...s.lista.filter((a) => a.titulo !== titulo || a.action), { id: proximo++, titulo, icone, duration, ...resto }].slice(-MAXIMO) }))

/** Avisa sem interromper: `avisar('Texto')`, `avisar.certo(...)` ou `avisar.erro(...)`. */
export const avisar = Object.assign(mostrar('sino'), { certo: mostrar('certo'), erro: mostrar('erro'), limpar: () => useAvisos.setState({ lista: [] }) })
