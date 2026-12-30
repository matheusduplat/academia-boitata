import { Container, Graphics } from 'pixi.js'
import { chama, ruido, traco } from '../figuras/tracos'
import { quantosArcos, type Paisagem } from './paisagem'

const medidasDoArco = (L: number, chao: number) => {
  const vao = L / quantosArcos(L)
  const r = Math.min(vao * 0.34, 108)
  return { vao, r, topo: chao - r - 74 }
}

/** Trecho de parede do porão com a largura do palco; repetido lado a lado, emenda no pilar. */
function desenharParede(L: number, chao: number) {
  const g = new Graphics()
  g.rect(0, 0, L, chao).fill('#1a3f47')
  const tons = ['#1f4a53', '#234f58', '#1c444c', '#29575f']
  for (let y = -6, l = 0; y < chao; y += 26, l++)
    for (let x = l % 2 ? -36 : -4, c = 0; x < L; c++) {
      const w = 48 + ruido(l, c) * 30
      g.roundRect(x + 1.5, y + 1.5, w - 3, 23, 5).fill(tons[Math.floor(ruido(c, l + 9) * 4)]!).rect(x + 6, y + 3, w - 14, 2).fill({ color: '#ffffff', alpha: 0.05 })
      x += w
    }

  const arcos = quantosArcos(L)
  const { vao, r, topo } = medidasDoArco(L, chao)
  for (let i = 0; i < arcos; i++) {
    const cx = vao * (i + 0.5)
    const porta = (e: number, base = chao, dy = 0) => g.moveTo(cx - r - e, base).lineTo(cx - r - e, topo + r + dy).arc(cx, topo + r + dy, r + e, Math.PI, 0).lineTo(cx + r + e, base).closePath()
    porta(21).fill('#0c2228')
    porta(18).fill('#8c4430')
    // tijolos do arco, um a um
    for (let k = 0; k < 15; k++) {
      const [a, b] = [Math.PI + (k * Math.PI) / 15 + 0.012, Math.PI + ((k + 1) * Math.PI) / 15 - 0.012]
      const [ri, re] = [r + 3, r + 17]
      const p = (q: number, raio: number) => [cx + Math.cos(q) * raio, topo + r + Math.sin(q) * raio] as const
      g.poly([...p(a, ri), ...p(b, ri), ...p(b, re), ...p(a, re)]).fill(k === 7 ? '#ffc48a' : ['#c86a4b', '#b85d41', '#d67a58'][k % 3]!)
    }
    for (let y = topo + r + 2, k = 0; y < chao - 4; y += 15, k++) for (const x of [cx - r - 17, cx + r + 3]) g.roundRect(x, y, 14, 13, 2).fill(['#b85d41', '#c86a4b', '#d67a58'][(k + (x > cx ? 1 : 0)) % 3]!)
    porta(0).fill('#081a1f')
  }

  // pilares com capitel
  for (let i = 0; i < arcos; i++) {
    const x = vao * i
    g.rect(x - 15, 0, 30, chao).fill('#2b5a62').rect(x + 4, 0, 11, chao).fill('#224b53').rect(x - 15, 0, 3, chao).fill('#3d7580')
    g.roundRect(x - 21, chao - 18, 42, 18, 3).fill('#356a73').stroke({ width: 2, color: '#0f2a30' }).roundRect(x - 20, 18, 40, 12, 3).fill('#356a73').stroke({ width: 2, color: '#0f2a30' })
  }

  g.rect(0, chao - 4, L, 5).fill('#0f2a30')

  // objetos do porão
  const barril = (x: number, y: number, k: number) => {
    g.ellipse(x, y, 32 * k, 7 * k).fill({ color: 0x000000, alpha: 0.35 })
    g.moveTo(x - 21 * k, y).quadraticCurveTo(x - 32 * k, y - 32 * k, x - 21 * k, y - 64 * k).lineTo(x + 21 * k, y - 64 * k).quadraticCurveTo(x + 32 * k, y - 32 * k, x + 21 * k, y).closePath().fill('#7d5232').stroke(traco(2.4))
    g.moveTo(x + 7 * k, y - 1).quadraticCurveTo(x + 14 * k, y - 32 * k, x + 7 * k, y - 63 * k).lineTo(x + 20 * k, y - 63 * k).quadraticCurveTo(x + 30 * k, y - 32 * k, x + 20 * k, y - 1).closePath().fill('#5d3a22')
    for (const f of [52, 18]) g.moveTo(x - 26 * k, y - f * k).quadraticCurveTo(x, y - (f - 6) * k, x + 26 * k, y - f * k).stroke({ width: 6 * k, color: '#93a39e' })
    g.ellipse(x, y - 64 * k, 21 * k, 6 * k).fill('#a06d45').stroke(traco(2.2))
  }
  const x0 = vao * Math.floor(arcos / 2)
  barril(x0 - 26, chao + 10, 0.72)
  barril(x0 + 20, chao + 15, 0.86)
  const caixa = (x: number, y: number, s: number) => g.rect(x, y - s, s, s).fill('#8a5c38').stroke(traco(2.2)).moveTo(x + 3, y - 3).lineTo(x + s - 3, y - s + 3).moveTo(x + 3, y - s + 3).lineTo(x + s - 3, y - 3).stroke({ width: 4, color: '#6d4428' }).rect(x + 2, y - s + 2, s - 4, s - 4).stroke({ width: 4, color: '#a87348' })
  caixa(vao * (arcos - 1) + 22, chao + 10, 40)
  caixa(vao * (arcos - 1) + 30, chao - 30, 28)

  // estandartes da academia
  for (const i of [0, 1, arcos - 1]) {
    const x = vao * i
    if (i === Math.floor(arcos / 2) && arcos > 3) continue
    g.moveTo(x - 13, 34).lineTo(x + 13, 34).lineTo(x + 13, 74).lineTo(x, 88).lineTo(x - 13, 74).closePath().fill('#2f63b8').stroke(traco(2))
    g.moveTo(x, 44).quadraticCurveTo(x + 10, 58, x + 5, 67).quadraticCurveTo(x, 73, x - 5, 67).quadraticCurveTo(x - 9, 60, x, 44).fill('#ffb347')
  }

  return g
}

/**
 * Corredor visto por dentro de um arco. Cada plano se desloca um pouco conforme o arco cruza a tela,
 * então o fundo parece mesmo distante quando o grupo anda.
 */
function criarCorredor(L: number, chao: number, comEscada: boolean) {
  const { r, topo } = medidasDoArco(L, chao)
  const c = new Container()
  const planos = ([[-16, '#0c252b'], [-34, '#10313a'], [-52, '#163f49'], [-68, '#1f5560']] as const).filter(([e]) => r + e > 14).map(([e, cor]) => {
    const base = chao - 4 + e * 0.28
    const y = topo + r - e * 0.16
    const g = new Graphics().moveTo(-r - e, base).lineTo(-r - e, y).arc(0, y, r + e, Math.PI, 0).lineTo(r + e, base).closePath().fill(cor)
    c.addChild(g)
    return g
  })
  if (comEscada) {
    const g = new Graphics()
    for (let k = 0; k < 3; k++) g.rect(-26 + k * 1, chao - 30 + k * 7, 52 + k * 6 - k * 5, 6).fill({ color: '#2f6b76', alpha: 0.7 })
    c.addChild(g)
    planos.push(g)
  }
  /** `lado` vai de -1 (arco à esquerda da tela) a 1 (à direita). */
  const olhar = (lado: number) => planos.forEach((g, k) => { g.x = -lado * 5.5 * (Math.min(k, 3) + 1) * 0.62 })
  return { corredor: c, olhar }
}

function desenharTocha() {
  const c = new Container()
  c.addChild(new Graphics().roundRect(-4, 0, 8, 36, 3).fill('#7a4f30').stroke(traco(2)).roundRect(-10, -5, 20, 11, 3).fill('#e2b45c').stroke(traco(2)))
  const fogo = new Graphics()
  c.addChild(fogo)
  const quadro = (t: number) => {
    fogo.clear()
    chama(fogo, 0, -3, 42 + Math.sin(t * 9) * 5, Math.sin(t * 6) * 4, '#ff7a2e')
    chama(fogo, 0, -3, 24 + Math.sin(t * 11) * 3, Math.sin(t * 7) * 2, '#ffe08a')
  }
  quadro(0)
  return { luz: c, quadro }
}

export const POROES: Paisagem = {
  parede: desenharParede,
  corredor: criarCorredor,
  luz: { desenhar: desenharTocha, y: () => 122, brilhoY: () => 104, cor: '#ff9a4c', tamanho: 330 },
  piso: { fundo: '#213f43', tons: ['#35595b', '#3b6263', '#305254', '#416a69'], laje: 74 },
}
