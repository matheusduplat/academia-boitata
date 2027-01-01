import { Container, FillGradient, Graphics } from 'pixi.js'
import { TINTA } from './tinta'

export interface Figura {
  raiz: Container
  altura: number
  /** Meia largura, para saber onde parar ao chegar perto. */
  raio: number
  /** De onde saem os feitiços e onde fica o brilho. */
  ponta: { x: number; y: number }
  /** Parte que golpeia ou se ergue ao lançar um feitiço. */
  braco?: Container
  /** Movimento próprio da figura, chamado a cada quadro. */
  quadro?: (t: number) => void
  /** Passada: `fase` em radianos e `forca` de 0 (parado) a 1. */
  passo?: (fase: number, forca: number) => void
}

export { TINTA }
export const traco = (width = 2.6) => ({ width, color: TINTA, join: 'round', cap: 'round' }) as const
export const sombra = (r: number, x = 0) => new Graphics().ellipse(x, 0, r, r * 0.2).fill({ color: 0x000000, alpha: 0.38 })

const degrades = new Map<string, FillGradient>()
/** Degradê vertical, guardado para não recriar a mesma textura a cada figura. */
export function grad(topo: string, base: string) {
  const chave = topo + base
  let g = degrades.get(chave)
  if (!g) {
    g = new FillGradient({ type: 'linear', start: { x: 0, y: 0 }, end: { x: 0, y: 1 }, textureSpace: 'local', colorStops: [{ offset: 0, color: topo }, { offset: 1, color: base }] })
    degrades.set(chave, g)
  }
  return g
}

export function montar(partes: Container[], escala: number, altura: number, raio: number, ponta: { x: number; y: number }, extra: Partial<Figura> = {}): Figura {
  const raiz = new Container()
  const dentro = new Container({ scale: escala })
  dentro.addChild(...partes)
  raiz.addChild(dentro)
  return { raiz, altura: altura * escala, raio: raio * escala, ponta: { x: ponta.x * escala, y: ponta.y * escala }, ...extra }
}

export const ruido = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s) }
export const chama = (g: Graphics, x: number, y: number, h: number, vento: number, cor: string) =>
  g.moveTo(x - h * 0.32, y).quadraticCurveTo(x - h * 0.36, y - h * 0.5, x + vento, y - h).quadraticCurveTo(x + h * 0.4, y - h * 0.45, x + h * 0.32, y).quadraticCurveTo(x, y + h * 0.16, x - h * 0.32, y).fill(cor)

