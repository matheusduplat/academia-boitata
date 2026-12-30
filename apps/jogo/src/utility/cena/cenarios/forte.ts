import { Container, Graphics } from 'pixi.js'
import { brilhoEm } from '../efeitos'
import { chama, grad, ruido, TINTA, traco } from '../figuras/tracos'
import type { Paisagem } from './paisagem'

/** Linha em que o mar encontra o céu. */
const MAR = 104

function desenharCeu(L: number, chao: number) {
  const g = new Graphics().rect(0, 0, L, MAR).fill(grad('#0c1f3f', '#3f7f96'))
  for (let i = 0; i < 60; i++) g.circle(ruido(i, 41) * L, ruido(i, 42) * MAR * 0.75, 0.7 + ruido(i, 43) * 1.1).fill({ color: '#ffffff', alpha: 0.3 + ruido(i, 44) * 0.6 })
  const x = L * 0.62
  g.circle(x, 40, 24).fill(grad('#f4fbff', '#b9dbe8')).circle(x - 8, 34, 4).circle(x + 8, 46, 5.5).fill({ color: '#8fb8c8', alpha: 0.45 })
  g.rect(0, MAR, L, chao - MAR).fill(grad('#2a6f86', '#0e3046'))
  // rastro da lua na água
  for (let i = 0; i < 11; i++) g.roundRect(x - 10 - i * 3 + (ruido(i, 45) - 0.5) * 16, MAR + 4 + i * 8, 20 + i * 6, 2.4, 1.2).fill({ color: '#dff6ff', alpha: 0.5 - i * 0.03 })
  return g
}

/** Ondas, um farol e navios parados ao longe; repete a cada L. */
function desenharHorizonte(L: number) {
  const g = new Graphics()
  const n = Math.round(L / 38)
  for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) {
    const [x, y] = [((i + (r % 2) * 0.5) * L) / n, MAR + 9 + r * 15]
    g.moveTo(x, y).quadraticCurveTo(x + 7 + r, y - 4 - r, x + 14 + r * 2, y).stroke({ width: 1.6 + r * 0.3, color: '#a8e0ec', alpha: 0.35, cap: 'round' })
  }
  const ilha = L * 0.42
  g.moveTo(ilha - 62, MAR + 2).quadraticCurveTo(ilha - 30, MAR - 20, ilha, MAR - 18).quadraticCurveTo(ilha + 36, MAR - 16, ilha + 66, MAR + 2).closePath().fill('#143a4e')
  g.moveTo(ilha - 9, MAR - 16).lineTo(ilha - 6, MAR - 66).lineTo(ilha + 6, MAR - 66).lineTo(ilha + 9, MAR - 16).closePath().fill('#d8e4ea')
  for (const [a, b] of [[-54, -44], [-34, -24]] as const) g.rect(ilha - 8, MAR + a, 16, b - a).fill('#c4553c')
  g.rect(ilha - 9, MAR - 68, 18, 4).fill('#23323a').rect(ilha - 5, MAR - 78, 10, 10).fill('#ffe9a0').moveTo(ilha - 8, MAR - 78).lineTo(ilha + 8, MAR - 78).lineTo(ilha, MAR - 87).closePath().fill('#23323a')
  // O facho some aos poucos: camadas cada vez mais curtas.
  for (let i = 1; i <= 6; i++) for (const lado of [-1, 1]) {
    const [alcance, abre] = [i * 26, i * 3.6]
    g.moveTo(ilha + lado * 5, MAR - 76).lineTo(ilha + lado * alcance, MAR - 77 - abre).lineTo(ilha + lado * alcance, MAR - 69 + abre).lineTo(ilha + lado * 5, MAR - 70).closePath().fill({ color: '#ffe9a0', alpha: 0.045 })
  }
  for (const [k, e] of [[0.2, 0.75], [0.8, 1]] as const) {
    const [x, y] = [L * k, MAR + 5]
    g.moveTo(x - 32 * e, y - 9 * e).lineTo(x + 32 * e, y - 11 * e).lineTo(x + 23 * e, y + 3).lineTo(x - 23 * e, y + 3).closePath().fill('#10293a')
    for (const [m, h] of [[-13, 40], [6, 50]] as const) g.rect(x + m * e, y - h * e, 2, (h - 8) * e).fill('#10293a').moveTo(x + (m + 3) * e, y - (h - 4) * e).quadraticCurveTo(x + (m + 22) * e, y - h * 0.62 * e, x + (m + 3) * e, y - 15 * e).closePath().fill({ color: '#6f98a8', alpha: 0.75 })
  }
  return g
}

/** Muralha com ameias, canhões e guaritas; a emenda cai no meio de uma ameia. */
function desenharMuralha(L: number, chao: number) {
  const g = new Graphics()
  const vaos = Math.max(3, Math.round(L / 300))
  const passo = L / vaos
  const topo = chao - 64
  g.rect(0, topo, L, 64).fill(grad('#a89e86', '#574f45'))
  // pedras
  for (let r = 0; r < 4; r++) {
    const n = Math.round(L / 46)
    for (let i = 0; i < n; i++) {
      const [x, y, w] = [((i + (r % 2) * 0.5) * L) / n, topo + 8 + r * 14, L / n]
      if (ruido(i, r + 61) > 0.62) g.roundRect(x + 2, y + 1, w - 4, 11, 2).fill({ color: ruido(i, r + 71) > 0.5 ? '#c9bfa4' : '#4d463d', alpha: 0.35 })
      g.moveTo(x, y).lineTo(x, y + 14).stroke({ width: 1.6, color: '#3a342e', alpha: 0.6 })
    }
    g.moveTo(0, topo + 8 + r * 14).lineTo(L, topo + 8 + r * 14).stroke({ width: 1.6, color: '#3a342e', alpha: 0.6 })
  }
  // ameias, com vão aberto onde fica cada canhão
  const m = Math.round(passo / 50)
  for (let v = 0; v < vaos; v++) for (let i = 0; i < m; i++) {
    const x = v * passo + ((i + 0.5) * passo) / m
    if (Math.abs(x - (v + 0.5) * passo) < 34) continue
    const w = (passo / m) * 0.62
    g.rect(x - w / 2, topo - 22, w, 24).fill(grad('#c4b99e', '#8f8570')).stroke(traco(2.4)).rect(x - w / 2 - 3, topo - 26, w + 6, 7).fill('#d8ceb4').stroke(traco(2))
  }
  g.rect(0, topo - 2, L, 9).fill('#d8ceb4').moveTo(0, topo - 2).lineTo(L, topo - 2).moveTo(0, topo + 7).lineTo(L, topo + 7).stroke({ width: 2.2, color: TINTA })
  for (let v = 0; v < vaos; v++) {
    const c = (v + 0.5) * passo
    if (v % 2 === 0) {
      // canhão apontado para o mar
      g.moveTo(c - 32, chao - 20).lineTo(c + 30, chao - 20).lineTo(c + 22, chao - 38).lineTo(c - 22, chao - 38).closePath().fill(grad('#9a6338', '#54321c')).stroke(traco(2.6))
      g.moveTo(c - 34, chao - 34).lineTo(c - 36, chao - 54).lineTo(c + 40, chao - 72).lineTo(c + 45, chao - 56).closePath().fill(grad('#5d6b78', '#1c242c')).stroke(traco(2.8)).moveTo(c + 37, chao - 75).lineTo(c + 48, chao - 77).lineTo(c + 53, chao - 54).lineTo(c + 42, chao - 52).closePath().fill('#46525e').stroke(traco(2.4)).circle(c - 40, chao - 44, 6).fill('#2f3a44').stroke(traco(2.2))
      for (const x of [-18, 16]) { g.circle(c + x, chao - 15, 14).fill('#6b4428').stroke(traco(2.8)).circle(c + x, chao - 15, 4).fill('#e2b45c').stroke(traco(1.6)); for (let i = 0; i < 4; i++) g.moveTo(c + x + Math.cos(i * 1.571 + 0.4) * 5, chao - 15 + Math.sin(i * 1.571 + 0.4) * 5).lineTo(c + x + Math.cos(i * 1.571 + 0.4) * 12, chao - 15 + Math.sin(i * 1.571 + 0.4) * 12).stroke({ width: 2.6, color: '#3a2415' }) }
      for (const [x, y] of [[62, 7], [76, 7], [69, 18]] as const) g.circle(c + x, chao - y, 7).fill(grad('#5d6b78', '#161c22')).stroke(traco(2))
    } else {
      // guarita redonda, com cúpula
      g.moveTo(c - 26, chao - 2).lineTo(c - 26, chao - 104).lineTo(c + 26, chao - 104).lineTo(c + 26, chao - 2).closePath().fill(grad('#d8ceb4', '#7d7462')).stroke(traco(2.8)).rect(c + 13, chao - 102, 12, 98).fill({ color: '#3a342e', alpha: 0.28 })
      g.rect(c - 32, chao - 110, 64, 9).fill('#e6dcc2').stroke(traco(2.4)).moveTo(c - 28, chao - 110).quadraticCurveTo(c - 26, chao - 140, c, chao - 144).quadraticCurveTo(c + 26, chao - 140, c + 28, chao - 110).closePath().fill(grad('#c4553c', '#7a2e22')).stroke(traco(2.8)).circle(c, chao - 148, 5).fill('#ffd35c').stroke(traco(2))
      g.roundRect(c - 5, chao - 92, 10, 24, 5).fill('#ffc24a').stroke(traco(2.4)).moveTo(c - 13, chao - 2).lineTo(c - 13, chao - 38).arc(c, chao - 38, 13, Math.PI, 0).lineTo(c + 13, chao - 2).closePath().fill('#1a1620').stroke(traco(2.6))
    }
  }
  // limo e algas que a maré deixou
  const k = Math.round(L / 34)
  for (let i = 0; i < k; i++) if (ruido(i, 81) > 0.45) { const [x, h] = [((i + 0.5) * L) / k, 6 + ruido(i, 82) * 12]; g.moveTo(x - 12, chao).quadraticCurveTo(x - 6, chao - h, x, chao - h * 0.6).quadraticCurveTo(x + 6, chao - h * 1.2, x + 12, chao).closePath().fill({ color: ruido(i, 83) > 0.5 ? '#3f8a5c' : '#2f6b58', alpha: 0.9 }) }
  g.rect(0, topo - 26, L, 90).fill({ color: '#0e2a4a', alpha: 0.2 })
  g.rect(0, chao - 3, L, 5).fill('#3a4a50').rect(0, chao - 1, L, 2).fill(TINTA)
  return g
}

/** Braseiro de ferro sobre a muralha. */
function desenharBraseiro(chao: number) {
  const luz = new Container()
  const g = new Graphics()
  g.moveTo(-9, chao).lineTo(-2, chao - 74).lineTo(2, chao - 74).lineTo(9, chao).stroke({ width: 7, color: TINTA, join: 'round' }).moveTo(-9, chao).lineTo(-2, chao - 74).lineTo(2, chao - 74).lineTo(9, chao).stroke({ width: 3, color: '#5d6b78', join: 'round' })
  g.moveTo(-17, chao - 90).lineTo(17, chao - 90).lineTo(9, chao - 72).lineTo(-9, chao - 72).closePath().fill(grad('#5d6b78', '#1c242c')).stroke(traco(2.4))
  const fogo = new Graphics()
  luz.addChild(fogo, g)
  return {
    luz,
    quadro: (t: number) => {
      fogo.clear()
      const v = Math.sin(t * 6) * 4
      chama(fogo, 0, chao - 86, 36 + Math.sin(t * 10) * 4, v, '#ff6a24')
      chama(fogo, 0, chao - 87, 23 + Math.sin(t * 12) * 3, v * 0.6, '#ffd35c')
    },
  }
}

/** Forte cercado pelo mar, à noite. */
export const FORTE: Paisagem = {
  ceu: (L, chao) => [desenharCeu(L, chao), brilhoEm('#cfeeff', 340, 0.5, L * 0.62, 40)],
  horizonte: desenharHorizonte,
  parede: desenharMuralha,
  luz: { desenhar: desenharBraseiro, y: () => 0, brilhoY: (chao) => chao - 100, cor: '#ff9a4c', tamanho: 230 },
  piso: { fundo: '#1c2a30', tons: ['#5d6a68', '#68756f', '#53605f', '#717c74'], laje: 58 },
}
