import type { Elemento } from '@boitata/combate'
import { Container, Graphics } from 'pixi.js'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'
import { grad, montar, sombra, TINTA, traco, type Figura } from './tracos'

/** Raposinha encantada, no elemento da primeira runa; flutua e olha para a direita. */
export function desenharCriatura(elemento: Elemento): Figura {
  const [claro, escuro] = ({ fogo: ['#ffb35c', '#d9421f'], agua: ['#8fd8ff', '#2766c0'], vento: ['#dcfff2', '#58b79a'], vida: ['#d3ff9a', '#4c9a35'], sombra: ['#c9a6ff', '#4a2a86'], neutro: ['#fff6d8', '#c9a35a'] } as const)[elemento]
  const cor = COR_ELEMENTO[elemento]
  const voo = new Container()
  const cauda = new Graphics()
  const g = new Graphics()
  g.moveTo(-14, -8).quadraticCurveTo(-18, -26, 0, -28).quadraticCurveTo(16, -28, 18, -14).quadraticCurveTo(18, -4, 10, -3).lineTo(8, 5).lineTo(3, -2).lineTo(-5, -2).lineTo(-7, 6).lineTo(-12, -2).closePath().fill(grad(claro, escuro)).stroke(traco(2.4))
  g.moveTo(-2, -4).quadraticCurveTo(8, -2, 13, -10).quadraticCurveTo(6, -14, -1, -10).closePath().fill({ color: '#ffffff', alpha: 0.6 })
  const cab = new Graphics({ position: { x: 14, y: -26 } })
  for (const [x, k] of [[-8, 0.92], [5, 1]] as const) cab.moveTo(x - 6 * k, -9).lineTo(x - 3 * k, -31 * k).lineTo(x + 8 * k, -11).closePath().fill(grad(claro, escuro)).stroke(traco(2.2)).moveTo(x - 2 * k, -12).lineTo(x - 1 * k, -23 * k).lineTo(x + 4 * k, -12).closePath().fill(escuro)
  cab.moveTo(-15, -4).quadraticCurveTo(-13, -17, 2, -17).quadraticCurveTo(13, -16, 24, -1).quadraticCurveTo(24, 4, 18, 4).quadraticCurveTo(0, 12, -11, 6).closePath().fill(grad(claro, escuro)).stroke(traco(2.4))
  cab.moveTo(4, 7).quadraticCurveTo(14, 6, 22, 1).quadraticCurveTo(12, -2, 2, 2).closePath().fill('#ffffff').circle(23, -0.5, 2.6).fill(TINTA)
  cab.ellipse(5, -5, 3.6, 4.6).fill('#ffffff').stroke(traco(1.4)).ellipse(6, -4.6, 1.9, 3.4).fill(TINTA).circle(7, -6.4, 1.1).fill('#ffffff')
  cab.moveTo(-9, -8).quadraticCurveTo(-5, -3, -9, 2).stroke({ width: 2, color: '#ffffff', alpha: 0.7, cap: 'round' })
  voo.addChild(cauda, g, cab)
  return montar([sombra(18), voo], 1, 66, 24, { x: 38, y: -48 }, {
    quadro: (t) => {
      voo.y = -18 + Math.sin(t * 3) * 3
      cab.rotation = Math.sin(t * 2.2) * 0.07
      cauda.clear()
      for (const [k, c] of [[1.12, TINTA], [1, escuro], [0.66, cor], [0.36, '#ffffff']] as const) {
        const v = Math.sin(t * 5) * 6
        cauda.moveTo(-10, -10).bezierCurveTo(-30 * k, -4, -42 * k, -22 + v, -34 * k, -46 * k + v).bezierCurveTo(-30 * k, -34 + v, -20, -30, -8, -20).closePath().fill(c)
      }
    },
  })
}
