import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Volumes {
  mudo: boolean
  /** De 0 a 1. */
  efeitos: number
  musica: number
  definir: (p: Partial<Pick<Volumes, 'mudo' | 'efeitos' | 'musica'>>) => void
}

/** Preferência do aparelho: vale para todos os jogadores deste navegador e não some ao apagar o progresso. */
export const useVolumes = create<Volumes>()(persist((set) => ({ mudo: false, efeitos: 0.5, musica: 0.4, definir: (p) => set(p) }), { name: 'academia-boitata-som' }))

export interface Mesa { ctx: BaseAudioContext; efeitos: GainNode; musica: GainNode }

/** Dois canais que passam por um limitador, para muitos sons juntos não estourarem. */
export function criarMesa(ctx: BaseAudioContext): Mesa {
  const limite = new DynamicsCompressorNode(ctx, { threshold: -14, ratio: 12, attack: 0.003, release: 0.2 })
  // O limitador aumenta o volume geral; esta folga evita estouro com tudo no máximo.
  limite.connect(new GainNode(ctx, { gain: 0.55 })).connect(ctx.destination)
  const canal = () => { const g = new GainNode(ctx, { gain: 0 }); g.connect(limite); return g }
  return { ctx, efeitos: canal(), musica: canal() }
}

interface MesaAoVivo extends Mesa { ctx: AudioContext }
let mesa: MesaAoVivo | null = null
const aoAbrir = new Set<(m: Mesa) => void>()

/** O volume percebido não é linear; o quadrado deixa o controle mais natural. */
function regular() {
  if (!mesa) return
  const { mudo, efeitos, musica } = useVolumes.getState()
  const agora = mesa.ctx.currentTime
  mesa.efeitos.gain.setTargetAtTime(mudo ? 0 : efeitos ** 2 * 2, agora, 0.03)
  mesa.musica.gain.setTargetAtTime(mudo ? 0 : musica ** 2 * 2, agora, 0.08)
}
useVolumes.subscribe(regular)

/** Outra aba assumiu o jogo: silêncio até recarregar. */
let calado = false
export function calar() {
  calado = true
  void mesa?.ctx.suspend().catch(() => {})
}

function abrir() {
  if (calado) return
  if (!mesa) {
    try { const ctx = new AudioContext(); mesa = { ...criarMesa(ctx), ctx } } catch { return }
    regular()
    for (const fn of aoAbrir) fn(mesa)
  }
  if (document.visibilityState === 'visible') void mesa.ctx.resume().catch(() => {})
}
// O navegador só libera o som depois de um toque. Com a aba escondida, silêncio.
for (const gesto of ['pointerdown', 'keydown'] as const) addEventListener(gesto, abrir, { capture: true, passive: true })
document.addEventListener('visibilitychange', () => { if (mesa && !calado) void (document.visibilityState === 'visible' ? mesa.ctx.resume() : mesa.ctx.suspend()).catch(() => {}) })

/** A mesa, se o som já foi liberado e não está mudo. */
export const mesaPronta = () => (mesa && mesa.ctx.state === 'running' && !useVolumes.getState().mudo ? mesa : null)
export const quandoAbrir = (fn: (m: Mesa) => void) => { if (mesa) fn(mesa); aoAbrir.add(fn); return () => { aoAbrir.delete(fn) } }
