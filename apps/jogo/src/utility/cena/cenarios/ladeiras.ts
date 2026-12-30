import { Container, Graphics } from 'pixi.js'
import { grad, ruido, TINTA, traco } from '../figuras/tracos'
import { brilhoEm } from '../efeitos'
import type { Paisagem } from './paisagem'

function desenharCeu(L: number, chao: number) {
  const g = new Graphics().rect(0, 0, L, chao).fill(grad('#141a45', '#8a4f86'))
  for (let i = 0; i < 70; i++) g.circle(ruido(i, 1) * L, ruido(i, 2) * chao * 0.62, 0.7 + ruido(i, 3) * 1.2).fill({ color: '#ffffff', alpha: 0.35 + ruido(i, 4) * 0.6 })
  const x = L * 0.78
  g.circle(x, 44, 28).fill(grad('#fff8dc', '#ffdf9a')).circle(x - 9, 36, 5).circle(x + 10, 50, 6.5).circle(x + 5, 32, 3.5).fill({ color: '#e0b86a', alpha: 0.4 })
  return g
}

/** Silhueta distante da cidade alta, com a torre do elevador; repete a cada L. */
function desenharHorizonte(L: number, chao: number) {
  const g = new Graphics()
  for (const [tom, alto, semente] of [['#453a78', 118, 11], ['#332b5e', 92, 29]] as const) {
    const n = Math.round(L / 46)
    for (let i = 0; i < n; i++) {
      const [x, w] = [(i * L) / n, L / n + 1]
      const h = alto * (0.55 + ruido(i, semente) * 0.55)
      g.rect(x, chao - h - 40, w, h + 40).fill(tom)
      if (ruido(i, semente + 1) > 0.5) g.moveTo(x - 2, chao - h - 40).lineTo(x + w / 2, chao - h - 54).lineTo(x + w + 2, chao - h - 40).closePath().fill(tom)
      for (let k = 0; k < 3; k++) if (ruido(i * 7 + k, semente + 2) > 0.55) g.rect(x + 8 + k * 11, chao - h - 26 + ruido(k, i) * 30, 4, 6).fill({ color: '#ffd98a', alpha: 0.7 })
    }
  }
  const x = L * 0.3
  g.rect(x, 24, 24, chao - 24).fill('#4a3f7a').rect(x - 5, 18, 34, 9).fill('#5a4d8e').rect(x + 24, 38, 88, 10).fill('#4a3f7a')
  for (let y = 34; y < chao - 60; y += 16) g.rect(x + 9, y, 6, 8).fill({ color: '#ffd98a', alpha: 0.75 })
  return g
}

const FACHADAS = [['#e8785a', '#a8442e'], ['#f2c14e', '#b57f22'], ['#5cb8b2', '#2a736f'], ['#e58fb0', '#a04a70'], ['#7f9fe0', '#4259a0'], ['#a8cf7a', '#5f8a3f']] as const

/** Casarões coloridos lado a lado; a emenda entre trechos cai na divisa de duas casas. */
function desenharCasario(L: number, chao: number) {
  const g = new Graphics()
  const n = Math.max(4, Math.round(L / 150))
  const pesos = Array.from({ length: n }, (_, i) => 0.8 + ruido(i, 5) * 0.5)
  const soma = pesos.reduce((a, b) => a + b, 0)
  let x = 0
  pesos.forEach((p, i) => {
    const w = (p / soma) * L
    const h = 112 + ruido(i, 8) * 30
    const topo = chao - h
    const [claro, escuro] = FACHADAS[(i * 5 + 1) % 6]!
    g.rect(x, topo, w, h).fill(grad(claro, escuro)).stroke(traco(2.4))
    g.rect(x + w - 9, topo + 2, 8, h - 3).fill({ color: '#1a1436', alpha: 0.2 })
    // beiral de telhas
    g.rect(x - 1, topo - 4, w + 2, 9).fill('#fff3dc').stroke(traco(2))
    for (let k = 0; k * 11 < w - 2; k++) g.roundRect(x + k * 11, topo - 15, Math.min(11, w - k * 11), 13, 4).fill(k % 2 ? '#c4553c' : '#a8402c').stroke({ width: 1.6, color: TINTA })
    const cols = w > 130 ? 3 : 2
    const vao = w / cols
    for (let c = 0; c < cols; c++) {
      const cx = x + vao * (c + 0.5)
      const acesa = ruido(i * 3 + c, 21) > 0.42
      // janela de cima com sacada
      const y1 = topo + 11
      g.moveTo(cx - 13, y1 + 37).lineTo(cx - 13, y1 + 11).arc(cx, y1 + 11, 13, Math.PI, 0).lineTo(cx + 13, y1 + 37).closePath().fill(acesa ? grad('#fff0b0', '#ffae4a') : grad('#35427a', '#1c2450')).stroke({ width: 5, color: '#fff3dc' }).moveTo(cx, y1).lineTo(cx, y1 + 37).moveTo(cx - 13, y1 + 20).lineTo(cx + 13, y1 + 20).stroke({ width: 2.2, color: acesa ? '#a8642c' : '#5a6aa8' })
      g.rect(cx - 19, y1 + 37, 38, 5).fill('#fff3dc').stroke(traco(1.8))
      for (let k = -16; k <= 16; k += 5.4) g.moveTo(cx + k, y1 + 38).lineTo(cx + k, y1 + 29).stroke({ width: 1.6, color: '#1c1a30' })
      g.moveTo(cx - 18, y1 + 29).lineTo(cx + 18, y1 + 29).stroke({ width: 2.4, color: '#1c1a30' })
      // térreo: porta em arco no meio, janelas dos lados
      const porta = c === Math.floor(cols / 2)
      const [lw, alto] = porta ? [15, 50] : [11, 30]
      const base = porta ? chao - 2 : chao - 18
      g.moveTo(cx - lw, base).lineTo(cx - lw, base - alto + lw).arc(cx, base - alto + lw, lw, Math.PI, 0).lineTo(cx + lw, base).closePath().fill(porta ? grad(['#2f6b5a', '#7a3a2a', '#2f4f8a'][i % 3]!, '#1a1a2e') : ruido(i + c, 33) > 0.5 ? grad('#ffdf9a', '#ff9a3c') : '#1c2450').stroke({ width: 4.4, color: '#fff3dc' })
      if (porta) g.moveTo(cx, base).lineTo(cx, base - alto + 3).stroke({ width: 2.2, color: TINTA }).circle(cx + 4, base - 24, 2).fill('#ffd35c')
    }
    x += w
  })
  // véu da noite sobre as cores
  g.rect(0, chao - 160, L, 160).fill({ color: '#1a1850', alpha: 0.24 })
  // bandeirinhas de rua a rua
  const cores = ['#ff6d5a', '#ffd35c', '#7fe6dc', '#ffffff', '#ff8fc6']
  const k = Math.round(L / 20)
  for (let i = 0; i < k; i++) {
    const px = (i * L) / k
    const y = 84 + Math.sin((i / k) * Math.PI * 2 * Math.round(L / 260)) * 9
    g.moveTo(px, y).lineTo(px + 11, y).lineTo(px + 5.5, y + 13).closePath().fill({ color: cores[i % 5]!, alpha: 0.9 })
  }
  g.rect(0, chao - 5, L, 6).fill('#8f8aa8').rect(0, chao - 1, L, 2).fill(TINTA)
  return g
}

function desenharPoste(chao: number) {
  const c = new Container()
  const g = new Graphics()
  g.rect(-3, chao - 104, 6, 104).fill('#2a3b43').stroke(traco(2)).roundRect(-9, chao - 9, 18, 9, 2).fill('#3a525c').stroke(traco(2)).ellipse(0, chao - 60, 6, 3.5).fill('#3a525c').stroke(traco(1.6))
  g.moveTo(-10, chao - 112).lineTo(-14, chao - 136).lineTo(14, chao - 136).lineTo(10, chao - 112).closePath().fill(grad('#fff6cf', '#ffb84a')).stroke(traco(2.4)).moveTo(-18, chao - 135).lineTo(18, chao - 135).lineTo(6, chao - 147).lineTo(-6, chao - 147).closePath().fill('#2a3b43').stroke(traco(2)).rect(-8, chao - 112, 16, 6).fill('#3a525c').stroke(traco(1.8))
  c.addChild(g)
  return { luz: c, quadro: () => {} }
}

/** Ladeira do centro antigo, à noite. */
export const LADEIRAS: Paisagem = {
  ceu: (L, chao) => [desenharCeu(L, chao), brilhoEm('#ffe9c0', 380, 0.5, L * 0.78, 44)],
  horizonte: desenharHorizonte,
  parede: desenharCasario,
  luz: { desenhar: desenharPoste, y: () => 0, brilhoY: (chao) => chao - 128, cor: '#ffcf7a', tamanho: 250 },
  piso: { fundo: '#1c1c33', tons: ['#4a4866', '#54516f', '#413f5c', '#5d5878'], laje: 46 },
}
