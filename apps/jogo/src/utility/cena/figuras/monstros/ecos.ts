import type { Materia } from '@boitata/combate'
import { Graphics } from 'pixi.js'
import { COR_MATERIA } from '@/utility/enumsAndObject/visual'
import { montar, sombra, type Figura } from '../tracos'

/** Adversário da Prova de Mestre: a sombra de um Mestre da mesma matéria. */
export function desenharEco(materia: Materia): Figura {
  const cor = COR_MATERIA[materia]
  const corpo = new Graphics()
  const roda = new Graphics({ position: { x: 0, y: -80 } })
  for (const [r, w, a] of [[64, 3.5, 0.9], [54, 1.8, 0.6]] as const) roda.circle(0, 0, r).stroke({ width: w, color: cor, alpha: a })
  for (let i = 0; i < 12; i++) { const r = (i * Math.PI) / 6; roda.moveTo(Math.cos(r) * 54, Math.sin(r) * 54).lineTo(Math.cos(r + 0.17) * 64, Math.sin(r + 0.17) * 64).stroke({ width: 3, color: cor }) }
  return montar([sombra(40), roda, corpo], 1.04, 160, 42, { x: -24, y: -84 }, {
    quadro: (t) => {
      roda.rotation = t * 0.5
      const y = Math.sin(t * 2) * 4 - 4
      corpo.clear().moveTo(-36, y)
      for (let i = 0; i < 5; i++) corpo.quadraticCurveTo(-29 + i * 14.5, y + 9 + Math.sin(t * 5 + i) * 5, -21 + i * 14.5, y - 5)
      corpo.quadraticCurveTo(42, y - 58, 22, y - 92).quadraticCurveTo(34, y - 142, 0, y - 146).quadraticCurveTo(-34, y - 142, -22, y - 92).quadraticCurveTo(-42, y - 58, -36, y).fill('#1b2a3d').stroke({ width: 4, color: cor, join: 'round' })
      corpo.moveTo(-17, y - 98).quadraticCurveTo(-18, y - 132, 0, y - 134).quadraticCurveTo(18, y - 132, 17, y - 98).quadraticCurveTo(0, y - 88, -17, y - 98).fill('#0a121d')
      corpo.ellipse(-8, y - 114, 5, 7).ellipse(7, y - 114, 5, 7).fill(cor).ellipse(-8, y - 114, 2.4, 4).ellipse(7, y - 114, 2.4, 4).fill('#ffffff')
      corpo.moveTo(-18, y - 82).quadraticCurveTo(0, y - 70, 18, y - 82).moveTo(-22, y - 40).quadraticCurveTo(-24, y - 20, -22, y - 12).moveTo(20, y - 40).quadraticCurveTo(24, y - 22, 22, y - 12).stroke({ width: 2.4, color: cor, alpha: 0.6, cap: 'round' })
      corpo.circle(0, y - 56, 11).fill(cor).stroke({ width: 3, color: '#ffffff', alpha: 0.7 }).circle(-3, y - 59, 3.6).fill('#ffffff')
    },
  })
}
