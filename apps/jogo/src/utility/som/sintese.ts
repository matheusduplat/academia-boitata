/** Peças de som feitas na hora: notas e chiados com começo, brilho e fim. */
export interface Nota {
  /** Frequência em Hz; `ate` faz o som deslizar. */
  f: number
  ate?: number
  onda?: OscillatorType
  dura: number
  forca?: number
  ataque?: number
  /** Abre ou fecha o brilho do som. */
  corte?: number
  corteAte?: number
}

export function nota(ctx: BaseAudioContext, saida: AudioNode, t: number, { f, ate, onda = 'sine', dura, forca = 0.3, ataque = 0.005, corte, corteAte }: Nota) {
  const o = new OscillatorNode(ctx, { type: onda, frequency: f })
  if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dura)
  o.frequency.setValueAtTime(f, t)
  const g = new GainNode(ctx, { gain: 0 })
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(forca, t + ataque)
  g.gain.exponentialRampToValueAtTime(0.0008, t + dura)
  if (corte) {
    const filtro = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: corte })
    filtro.frequency.setValueAtTime(corte, t)
    if (corteAte) filtro.frequency.exponentialRampToValueAtTime(corteAte, t + dura)
    o.connect(filtro).connect(g)
  } else o.connect(g)
  g.connect(saida)
  o.start(t)
  o.stop(t + dura + 0.03)
  o.onended = () => g.disconnect()
}

const chiados = new WeakMap<BaseAudioContext, AudioBuffer>()
function ruidoBranco(ctx: BaseAudioContext) {
  let b = chiados.get(ctx)
  if (!b) {
    b = new AudioBuffer({ length: ctx.sampleRate, sampleRate: ctx.sampleRate })
    const d = b.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    chiados.set(ctx, b)
  }
  return b
}

export interface Chiado { tipo?: BiquadFilterType; de: number; ate?: number; q?: number; dura: number; forca?: number; ataque?: number }

export function chiado(ctx: BaseAudioContext, saida: AudioNode, t: number, { tipo = 'bandpass', de, ate, q = 1, dura, forca = 0.3, ataque = 0.004 }: Chiado) {
  const s = new AudioBufferSourceNode(ctx, { buffer: ruidoBranco(ctx), loop: true })
  const filtro = new BiquadFilterNode(ctx, { type: tipo, frequency: de, Q: q })
  filtro.frequency.setValueAtTime(de, t)
  if (ate) filtro.frequency.exponentialRampToValueAtTime(ate, t + dura)
  const g = new GainNode(ctx, { gain: 0 })
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(forca, t + ataque)
  g.gain.exponentialRampToValueAtTime(0.0008, t + dura)
  s.connect(filtro).connect(g).connect(saida)
  s.start(t, Math.random() * 0.5)
  s.stop(t + dura + 0.03)
  s.onended = () => g.disconnect()
}

/** Frequência de uma nota pelo número MIDI; 69 é o Lá de 440 Hz. */
export const midi = (n: number) => 440 * 2 ** ((n - 69) / 12)
