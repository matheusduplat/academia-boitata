import type { Elemento } from '@boitata/combate'
import { mesaPronta, type Mesa } from './motor'
import { chiado, midi, nota } from './sintese'

export type Efeito = 'golpe' | 'critico' | 'cura' | 'escudo' | 'queda' | 'esquiva' | 'falha' | 'vitoria' | 'derrota' | 'achado' | 'raro' | 'epico' | 'lendario' | 'chefe' | 'pancada' | 'queda-chefe' | 'meta' | 'ouro' | 'melhoria' | 'descoberta' | `magia-${Elemento}`

type Tocador = (ctx: BaseAudioContext, s: AudioNode, t: number) => void
const subida = (notas: number[], passo: number, onda: OscillatorType, dura: number, forca: number): Tocador => (c, s, t) => notas.forEach((n, i) => nota(c, s, t + i * passo, { f: midi(n), onda, dura, forca }))

export const SONS: Record<Efeito, Tocador> = {
  golpe: (c, s, t) => { nota(c, s, t, { f: 170, ate: 62, dura: 0.12, forca: 0.4 }); chiado(c, s, t, { de: 1500, ate: 500, dura: 0.07, forca: 0.22 }) },
  critico: (c, s, t) => { nota(c, s, t, { f: 230, ate: 48, onda: 'triangle', dura: 0.24, forca: 0.6 }); chiado(c, s, t, { de: 3200, ate: 600, dura: 0.16, forca: 0.35 }); nota(c, s, t, { f: 1250, ate: 900, onda: 'triangle', dura: 0.14, forca: 0.12 }) },
  cura: subida([76, 81, 88], 0.06, 'sine', 0.35, 0.13),
  escudo: (c, s, t) => { nota(c, s, t, { f: 520, ate: 780, onda: 'triangle', dura: 0.26, forca: 0.14, ataque: 0.03 }); chiado(c, s, t, { tipo: 'highpass', de: 4500, dura: 0.16, forca: 0.04, ataque: 0.03 }) },
  queda: (c, s, t) => { nota(c, s, t, { f: 330, ate: 70, onda: 'triangle', dura: 0.5, forca: 0.32 }); chiado(c, s, t + 0.08, { tipo: 'lowpass', de: 700, ate: 120, dura: 0.35, forca: 0.25 }) },
  esquiva: (c, s, t) => chiado(c, s, t, { de: 900, ate: 3600, q: 2.5, dura: 0.18, forca: 0.16, ataque: 0.05 }),
  falha: (c, s, t) => { nota(c, s, t, { f: 210, ate: 95, onda: 'sawtooth', dura: 0.34, forca: 0.2, corte: 1100, corteAte: 300 }); nota(c, s, t, { f: 222, ate: 90, onda: 'sawtooth', dura: 0.34, forca: 0.2, corte: 1100, corteAte: 300 }) },
  vitoria: (c, s, t) => { subida([67, 72, 76, 79], 0.1, 'triangle', 0.42, 0.26)(c, s, t); subida([72, 76, 84], 0, 'triangle', 0.9, 0.12)(c, s, t + 0.42) },
  derrota: (c, s, t) => { subida([67, 63, 60], 0.2, 'triangle', 0.5, 0.24)(c, s, t); nota(c, s, t + 0.6, { f: midi(48), onda: 'triangle', dura: 0.9, forca: 0.22 }) },
  achado: subida([79, 84], 0.07, 'triangle', 0.22, 0.16),
  raro: (c, s, t) => { subida([76, 79, 83, 88, 91], 0.07, 'triangle', 0.5, 0.17)(c, s, t); chiado(c, s, t + 0.2, { tipo: 'highpass', de: 6000, dura: 0.6, forca: 0.05, ataque: 0.15 }) },
  // Espera o começo da fanfarra da vitória, no mesmo tom: sobe em bloco, abre um acorde cheio e deixa um brilho no ar.
  epico: (c, s, t) => {
    nota(c, s, t, { f: 65, ate: 131, onda: 'triangle', dura: 0.5, forca: 0.3, ataque: 0.25 })
    subida([67, 72, 76, 79, 84], 0.055, 'triangle', 0.4, 0.2)(c, s, t + 0.12)
    subida([60, 67, 72, 76, 84, 91], 0, 'triangle', 1.5, 0.13)(c, s, t + 0.42)
    nota(c, s, t + 0.42, { f: 110, ate: 65, onda: 'triangle', dura: 0.7, forca: 0.42 })
    subida([96, 91, 100, 96, 103], 0.11, 'sine', 0.6, 0.07)(c, s, t + 0.55)
    chiado(c, s, t + 0.4, { tipo: 'highpass', de: 5500, dura: 1.2, forca: 0.08, ataque: 0.1 })
  },
  // O épico inteiro, com um sino grave por baixo e um último brilho mais alto.
  lendario: (c, s, t) => {
    SONS.epico(c, s, t)
    for (const [f, forca] of [[131, 0.28], [196, 0.16], [392, 0.1]] as const) nota(c, s, t + 0.42, { f, onda: 'sine', dura: 2.4, forca })
    subida([91, 96, 100, 103, 108], 0.09, 'triangle', 0.9, 0.08)(c, s, t + 1.15)
  },
  chefe: (c, s, t) => { for (const i of [0, 0.24]) nota(c, s, t + i, { f: 105, ate: 40, onda: 'triangle', dura: 0.5, forca: 0.45 }); for (const f of [98, 104, 147]) nota(c, s, t + 0.24, { f, onda: 'sawtooth', dura: 1.1, forca: 0.1, ataque: 0.2, corte: 240, corteAte: 900 }) },
  pancada: (c, s, t) => { nota(c, s, t, { f: 125, ate: 40, onda: 'triangle', dura: 0.3, forca: 0.6 }); chiado(c, s, t, { tipo: 'lowpass', de: 900, ate: 200, dura: 0.2, forca: 0.35 }) },
  'queda-chefe': (c, s, t) => { nota(c, s, t, { f: 260, ate: 38, onda: 'triangle', dura: 1, forca: 0.55 }); chiado(c, s, t, { de: 2600, ate: 400, dura: 0.25, forca: 0.3 }); chiado(c, s, t + 0.5, { tipo: 'lowpass', de: 800, ate: 90, dura: 0.9, forca: 0.5, ataque: 0.04 }) },
  meta: subida([72, 79, 84], 0.09, 'triangle', 0.5, 0.2),
  ouro: (c, s, t) => { nota(c, s, t, { f: 1318, onda: 'square', dura: 0.07, forca: 0.07 }); nota(c, s, t + 0.06, { f: 1760, onda: 'square', dura: 0.26, forca: 0.08 }) },
  melhoria: (c, s, t) => { nota(c, s, t, { f: 2100, ate: 1900, onda: 'square', dura: 0.12, forca: 0.09, corte: 5000 }); chiado(c, s, t, { de: 4200, q: 3, dura: 0.08, forca: 0.2 }); subida([76, 83, 88], 0.07, 'triangle', 0.4, 0.17)(c, s, t + 0.09) },
  descoberta: (c, s, t) => { subida([64, 68, 71, 76, 80, 83, 88], 0.055, 'sine', 0.7, 0.16)(c, s, t) },
  'magia-fogo': (c, s, t) => { chiado(c, s, t, { tipo: 'lowpass', de: 350, ate: 2600, dura: 0.42, forca: 0.36, ataque: 0.1 }); nota(c, s, t, { f: 95, ate: 190, onda: 'sawtooth', dura: 0.36, forca: 0.14, ataque: 0.08, corte: 600 }) },
  'magia-agua': (c, s, t) => { for (const [i, f] of [420, 620, 520, 860].entries()) nota(c, s, t + i * 0.055, { f, ate: f * 1.7, dura: 0.12, forca: 0.17 }); chiado(c, s, t, { de: 800, ate: 1600, dura: 0.35, forca: 0.1, ataque: 0.1 }) },
  'magia-vento': (c, s, t) => { chiado(c, s, t, { de: 500, ate: 2400, q: 3, dura: 0.42, forca: 0.36, ataque: 0.14 }); chiado(c, s, t + 0.1, { de: 1800, ate: 700, q: 4, dura: 0.32, forca: 0.2, ataque: 0.08 }) },
  'magia-vida': subida([72, 76, 79, 84], 0.055, 'sine', 0.42, 0.15),
  'magia-sombra': (c, s, t) => { for (const f of [82, 87, 123]) nota(c, s, t, { f, ate: f * 0.7, onda: 'sawtooth', dura: 0.55, forca: 0.15, ataque: 0.09, corte: 260, corteAte: 900 }) },
  'magia-neutro': (c, s, t) => { nota(c, s, t, { f: 660, onda: 'triangle', dura: 0.4, forca: 0.16 }); nota(c, s, t, { f: 990, dura: 0.3, forca: 0.09 }) },
}

/** Descanso de cada som: em área, um golpe em quatro alvos não vira quatro pancadas. */
const DESCANSO = 0.07
const ultimo = new Map<Efeito, number>()

export function soar(efeito: Efeito, mesa: Mesa | null = mesaPronta()) {
  if (!mesa) return
  const t = mesa.ctx.currentTime
  if (t - (ultimo.get(efeito) ?? -1) < DESCANSO) return
  ultimo.set(efeito, t)
  SONS[efeito](mesa.ctx, mesa.efeitos, t + 0.005)
}
