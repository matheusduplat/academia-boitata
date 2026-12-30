import type { Graphics } from 'pixi.js'
import { ruido } from '../figuras/tracos'

/** Quanto o chão corre a mais que a parede em cada altura: quanto mais perto, mais rápido. */
export const ritmoDoChao = (y: number, A: number, chao: number) => 1 + ((y - chao) / (A - chao)) * 0.9

export interface Piso { fundo: string; tons: readonly [string, string, string, string]; laje: number }

/** Lajes em perspectiva, já deslocadas por `avanco`. */
export function desenharPiso(g: Graphics, L: number, A: number, chao: number, avanco: number, { fundo, tons, laje }: Piso) {
  g.clear().rect(0, chao, L, A - chao).fill(fundo)
  const largura = L / Math.ceil(L / laje)
  const alturas = [0, 0.1, 0.24, 0.43, 0.68, 1].map((k) => chao + (A - chao) * k)
  const lado = (x: number, y: number) => L / 2 + (x - avanco - L / 2) * ritmoDoChao(y, A, chao)
  // Agrupar as lajes por tom reduz de quase cem preenchimentos para quatro por quadro.
  const porTom: number[][][] = tons.map(() => [])
  for (let r = 0; r < 5; r++) {
    const d = r % 2 ? 0.5 : 0
    const [ya, yb] = [alturas[r]! + 1, alturas[r + 1]! - 1]
    const primeira = Math.floor(avanco / largura - d) - 1
    for (let c = primeira; (c + d) * largura < avanco + L + largura; c++) {
      const [xa, xb] = [(c + d) * largura, (c + 1 + d) * largura]
      if (lado(xb, yb) < 0 || lado(xa, yb) > L) continue
      porTom[Math.floor(ruido((c % 512) + 3, r) * 4)]!.push([lado(xa, ya) + 1.5, ya, lado(xb, ya) - 1.5, ya, lado(xb, yb) - 2, yb, lado(xa, yb) + 2, yb])
    }
  }
  porTom.forEach((lajes, i) => {
    if (!lajes.length) return
    for (const p of lajes) g.poly(p)
    g.fill(tons[i]!)
  })
}
