import { quandoAbrir, useVolumes, type Mesa } from './motor'
import { chiado, midi, nota } from './sintese'

/** Uma música curta que se repete: cada linha tem um símbolo por passo, e "." é silêncio. */
interface Musica {
  bpm: number
  /** Passos por tempo: 4 é binário, 3 dá balanço de mar. */
  divisao: number
  /** Nota mais grave (MIDI) e os degraus da escala. */
  tom: number
  escala: readonly number[]
  baixo: readonly string[]
  melodia: readonly string[]
  tambor: string
  agogo: string
  timbre: OscillatorType
}

const MENOR = [0, 2, 3, 5, 7, 8, 10], PENTA = [0, 3, 5, 7, 10], DORICO = [0, 2, 3, 5, 7, 9, 10]
/** Na ordem das Ruínas. As linhas de baixo e melodia se alternam a cada compasso. */
export const MUSICAS: readonly Musica[] = [
  { // Porões: lenta e misteriosa
    bpm: 84, divisao: 4, tom: 45, escala: MENOR, timbre: 'triangle',
    baixo: ['0.......4.......', '0.......5.......', '3.......4.......', '0.......4...2...'],
    melodia: ['..7...9.b...9...', '..8...9.7.......', '..a...9.8...7...', '..7...8...9.....'],
    tambor: 'x.......o.......', agogo: '....l.......h...',
  },
  { // Ladeiras: levada de rua, com agogô
    bpm: 98, divisao: 4, tom: 43, escala: PENTA, timbre: 'triangle',
    baixo: ['0..0..3.0..0..3.', '2..2..4.2..2..4.', '0..0..3.0..0..3.', '3..3..2.0.......'],
    melodia: ['5.7.8..7.5......', '7.8.9..8.7.5....', 'a..9.8.7.8......', '7..5.7.5........'],
    tambor: 'x..ox.o.x..ox.oo', agogo: 'h.hl.l.hh.l.l.h.',
  },
  { // Forte: balanço de mar
    bpm: 92, divisao: 3, tom: 41, escala: DORICO, timbre: 'sawtooth',
    baixo: ['0..4..0..4..', '3..5..3..5..', '6..3..6..3..', '0..4..0.....'],
    melodia: ['7.89..b..9..', 'a.98..7..8..', '6.78..a..8..', '7..9.87.....'],
    tambor: 'x..o..x..o.o', agogo: '......h.....',
  },
]

const valor = (s: string) => parseInt(s, 16)
const degrau = (m: Musica, d: number) => midi(m.tom + 12 * Math.floor(d / m.escala.length) + m.escala[d % m.escala.length]!)

/** Agenda um passo da música. Chefe: mais tambor e um baixo mais cheio. */
export function tocarPasso(ctx: BaseAudioContext, s: AudioNode, t: number, m: Musica, passo: number, chefe: boolean) {
  const n = m.tambor.length
  const [i, compasso] = [passo % n, Math.floor(passo / n)]
  const dura = 60 / m.bpm / m.divisao
  const b = m.baixo[compasso % m.baixo.length]![i]!
  if (b !== '.') nota(ctx, s, t, { f: degrau(m, valor(b)), onda: 'triangle', dura: dura * (chefe ? 2.4 : 3.2), forca: chefe ? 0.42 : 0.34, corte: 900 })
  // A melodia descansa um bloco a cada quatro, para não cansar quem deixa o jogo aberto.
  const l = Math.floor(compasso / m.melodia.length) % 4 === 3 ? '.' : m.melodia[compasso % m.melodia.length]![i]!
  if (l !== '.') nota(ctx, s, t, { f: degrau(m, valor(l) + m.escala.length), onda: m.timbre, dura: dura * 3, forca: m.timbre === 'sawtooth' ? 0.1 : 0.17, ataque: 0.012, corte: 1700, corteAte: 700 })
  const p = m.tambor[i]!
  if (p === 'x' || (chefe && i % m.divisao === 0)) nota(ctx, s, t, { f: 120, ate: 48, dura: 0.18, forca: 0.42 })
  else if (p === 'o') { nota(ctx, s, t, { f: 210, ate: 130, dura: 0.1, forca: 0.17 }); chiado(ctx, s, t, { de: 1800, dura: 0.05, forca: 0.07 }) }
  const a = m.agogo[i]!
  if (a !== '.') nota(ctx, s, t, { f: a === 'h' ? 1180 : 880, onda: 'square', dura: 0.09, forca: 0.028, corte: 3200 })
}

let atual = { ruina: 0, chefe: false }
export const tocarMusicaDa = (ruina: number, chefe: boolean) => { atual = { ruina, chefe } }

/** Agenda as notas com folga, porque o relógio da página atrasa. */
const FOLGA = 0.25
let ligada = false
quandoAbrir((mesa: Mesa) => {
  if (ligada) return
  ligada = true
  let passo = 0, proximo = mesa.ctx.currentTime + 0.1, tocando = atual.ruina
  setInterval(() => {
    const { ctx } = mesa
    const { mudo, musica } = useVolumes.getState()
    if (ctx.state !== 'running' || mudo || musica === 0) { proximo = ctx.currentTime + 0.1; return }
    if (atual.ruina !== tocando) { tocando = atual.ruina; passo = 0 }
    // Depois de uma pausa longa, recomeça daqui em vez de tocar tudo o que atrasou.
    if (proximo < ctx.currentTime) proximo = ctx.currentTime + 0.05
    const m = MUSICAS[tocando] ?? MUSICAS[0]!
    while (proximo < ctx.currentTime + FOLGA) {
      tocarPasso(ctx, mesa.musica, proximo, m, passo++, atual.chefe)
      proximo += 60 / (m.bpm * (atual.chefe ? 1.12 : 1)) / m.divisao
    }
  }, 60)
})
