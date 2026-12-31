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

export const membro = (g: Graphics, pontos: readonly number[], w: number, cor: string) => {
  for (const [largura, c] of [[w + 5, TINTA], [w, cor]] as const) {
    g.moveTo(pontos[0]!, pontos[1]!)
    for (let i = 2; i < pontos.length; i += 2) g.lineTo(pontos[i]!, pontos[i + 1]!)
    g.stroke({ width: largura, color: c, cap: 'round', join: 'round' })
  }
  return g
}

/** Perna presa ao quadril; `lado` é 1 para quem olha à direita e -1 à esquerda. */
export function perna(x: number, y: number, comprimento: number, w: number, calca: string, bota: string, lado: number) {
  const g = new Graphics({ position: { x, y } })
  membro(g, [0, 0, 0, comprimento - 6], w, calca)
  g.moveTo(-w * 0.75, comprimento - 12).lineTo(w * 0.75, comprimento - 12).lineTo(w * 0.8, comprimento - 6)
  if (lado > 0) g.quadraticCurveTo(w * 1.9, comprimento - 5, w * 1.75, comprimento).lineTo(-w * 0.85, comprimento)
  else g.lineTo(w * 0.85, comprimento).lineTo(-w * 1.75, comprimento).quadraticCurveTo(-w * 1.9, comprimento - 5, -w * 0.8, comprimento - 6)
  g.closePath().fill(bota).stroke(traco(2.2))
  return g
}

export const pernadas = (a: Container, b: Container, resto?: (fase: number, forca: number) => void) => (fase: number, forca: number) => {
  a.rotation = Math.sin(fase) * 0.7 * forca
  b.rotation = -Math.sin(fase) * 0.7 * forca
  resto?.(fase, forca)
}

export const chama = (g: Graphics, x: number, y: number, h: number, vento: number, cor: string) =>
  g.moveTo(x - h * 0.32, y).quadraticCurveTo(x - h * 0.36, y - h * 0.5, x + vento, y - h).quadraticCurveTo(x + h * 0.4, y - h * 0.45, x + h * 0.32, y).quadraticCurveTo(x, y + h * 0.16, x - h * 0.32, y).fill(cor)

export const bezier = (p: readonly number[], t: number) => {
  const u = 1 - t
  const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
  return { x: a * p[0]! + b * p[2]! + c * p[4]! + d * p[6]!, y: a * p[1]! + b * p[3]! + c * p[5]! + d * p[7]! }
}

/** Olho bravo que brilha, usado por quase todos os monstros. */
export const olho = (g: Graphics, x: number, y: number, r: number, cor: string, pupila = 0.36) =>
  g.circle(x, y, r).fill(cor).stroke(traco(1.8)).ellipse(x - r * 0.25, y, r * pupila * 0.7, r * 0.72).fill(TINTA).circle(x + r * 0.2, y - r * 0.4, r * 0.24).fill('#ffffff')

export const ruido = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s) }
