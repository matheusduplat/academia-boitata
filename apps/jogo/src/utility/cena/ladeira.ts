import type { EspecieInimigo } from '@boitata/combate'
import { Container, Graphics } from 'pixi.js'
import { chama, grad, membro, montar, olho, perna, pernadas, ruido, sombra, TINTA, traco, type Figura } from './tracos'

type MonstroDaLadeira = Extract<EspecieInimigo, 'gato' | 'lampiao' | 'cao' | 'pedra' | 'bonde' | 'mula'>

// ── Monstros ─────────────────────────────────────────────────────────────────

function pata(x: number, y: number, comprimento: number, w: number, cor: string, casco?: string) {
  const g = new Graphics({ position: { x, y } })
  membro(g, [0, 0, 2, comprimento * 0.5, -1, comprimento - 4], w, cor)
  if (casco) g.moveTo(-w * 0.8, comprimento - 8).lineTo(w * 0.7, comprimento - 8).lineTo(w * 0.9, comprimento).lineTo(-w * 1.1, comprimento).closePath().fill(casco).stroke(traco(2))
  else g.ellipse(-3, comprimento - 2, w * 0.95, w * 0.5).fill(cor).stroke(traco(2))
  return g
}
/** Quatro patas em diagonal, como num trote. */
const trote = (p: Container[], resto?: (k: number, f: number) => void) => (k: number, f: number) => {
  p.forEach((x, i) => { x.rotation = Math.sin(k + (i === 1 || i === 2 ? Math.PI : 0)) * 0.6 * f })
  resto?.(k, f)
}

function desenharGato(): Figura {
  const cor = '#4b4470'
  const patas = [pata(15, -20, 20, 7, '#332d52'), pata(-13, -20, 20, 7, '#332d52'), pata(21, -19, 19, 7, cor), pata(-7, -19, 19, 7, cor)]
  const cauda = new Graphics({ position: { x: 25, y: -32 } })
  const corpo = new Graphics()
  corpo.moveTo(-18, -30).quadraticCurveTo(0, -54, 22, -40).quadraticCurveTo(34, -30, 27, -17).quadraticCurveTo(6, -10, -15, -15).quadraticCurveTo(-24, -20, -18, -30).fill(grad('#6d64a0', '#332d52')).stroke(traco())
  for (const x of [2, 11, 20]) corpo.moveTo(x, -44 + (x - 2) * 0.18).lineTo(x + 3, -33).stroke({ width: 3.4, color: '#2a2445', cap: 'round' })
  const cab = new Graphics({ position: { x: -22, y: -40 } })
  for (const s of [-1, 1]) cab.moveTo(s * 15, -4).lineTo(s * 16, -25).lineTo(s * 3, -13).closePath().fill('#5a5286').stroke(traco(2.4)).moveTo(s * 13, -9).lineTo(s * 13.500, -19).lineTo(s * 6, -13).closePath().fill('#ff9ac0')
  cab.moveTo(-18, 2).quadraticCurveTo(-18, -16, 0, -16).quadraticCurveTo(18, -16, 18, 2).quadraticCurveTo(12, 15, 0, 15).quadraticCurveTo(-12, 15, -18, 2).fill(grad('#7a70b0', '#433b66')).stroke(traco())
  olho(cab, -8, -1, 5.600, '#b6ff4a', 0.26)
  olho(cab, 7, -1, 5.600, '#b6ff4a', 0.26)
  cab.moveTo(-14, -8).lineTo(-4, -5).moveTo(13, -8).lineTo(3, -5).stroke({ width: 2.6, color: TINTA, cap: 'round' })
  cab.moveTo(-3, 5).lineTo(2, 5).lineTo(-0.500, 8).closePath().fill('#ff9ac0').stroke(traco(1.2)).moveTo(-7, 9).quadraticCurveTo(-3, 13, -0.500, 9).quadraticCurveTo(2, 13, 6, 9).stroke({ width: 1.8, color: TINTA, cap: 'round' })
  cab.moveTo(-6, 10).lineTo(-5, 15).lineTo(-3, 11).closePath().moveTo(2, 11).lineTo(4, 15).lineTo(5, 10).closePath().fill('#ffffff').stroke(traco(1))
  for (const y of [4, 8]) cab.moveTo(-11, y).lineTo(-26, y - 3).moveTo(10, y).lineTo(24, y - 3).stroke({ width: 1.2, color: '#d8d0f5' })
  return montar([sombra(32), cauda, patas[0]!, patas[1]!, corpo, patas[2]!, patas[3]!, cab], 1.14, 70, 30, { x: -34, y: -40 }, {
    passo: trote(patas, (k, f) => { corpo.y = -Math.abs(Math.sin(k)) * 4 * f }),
    quadro: (t) => {
      const v = Math.sin(t * 3) * 9
      cauda.clear()
      for (const [w, c] of [[11, TINTA], [6.400, '#5a5286']] as const) cauda.moveTo(0, 0).bezierCurveTo(18, 0, 22 + v * 0.3, -18, 14 + v, -34).stroke({ width: w, color: c, cap: 'round' })
      cab.rotation = Math.sin(t * 2.1) * 0.06
      cab.y = -40 + corpo.y
    },
  })
}

function desenharLampiao(): Figura {
  const [pt, pf] = [perna(7, -20, 20, 5.500, '#23323a', '#1a252b', -1), perna(-7, -20, 20, 5.500, '#3a525c', '#2a3b43', -1)]
  const g = new Graphics()
  g.moveTo(-18, -20).lineTo(18, -20).lineTo(14, -30).lineTo(-14, -30).closePath().fill(grad('#5d7e8a', '#2a3b43')).stroke(traco())
  g.moveTo(-15, -30).lineTo(-23, -78).lineTo(23, -78).lineTo(15, -30).closePath().fill('#3a2a1c').stroke(traco())
  const fogo = new Graphics()
  const f = new Graphics()
  f.moveTo(-15, -30).lineTo(-23, -78).lineTo(23, -78).lineTo(15, -30).closePath().fill({ color: '#ffe9a0', alpha: 0.16 })
  for (const [a, b] of [[-15, -23], [15, 23], [-5, -8], [5, 8]] as const) f.moveTo(a, -30).lineTo(b, -78).stroke({ width: Math.abs(a) > 10 ? 4.500 : 2.400, color: TINTA, cap: 'round' })
  f.moveTo(-29, -77).lineTo(29, -77).lineTo(13, -95).lineTo(-13, -95).closePath().fill(grad('#5d7e8a', '#24333a')).stroke(traco()).roundRect(-7, -103, 14, 9, 2).fill('#3a525c').stroke(traco(2)).circle(0, -108, 5.500).stroke({ width: 5.500, color: TINTA }).circle(0, -108, 5.500).stroke({ width: 2.400, color: '#7fa0ab' })
  const braco = new Container({ position: { x: -20, y: -54 } })
  const b = new Graphics()
  for (let i = 0; i < 4; i++) b.ellipse(-5 - i * 7, 3 + i * 3.500, 5, 3.400).stroke({ width: 5, color: TINTA }).ellipse(-5 - i * 7, 3 + i * 3.500, 5, 3.400).stroke({ width: 2.200, color: '#9fb8c0' })
  b.circle(-35, 19, 9).fill(grad('#7fa0ab', '#2a3b43')).stroke(traco(2.2))
  for (let i = 0; i < 6; i++) { const r = i * 1.047; b.moveTo(-35 + Math.cos(r - 0.25) * 9, 19 + Math.sin(r - 0.25) * 9).lineTo(-35 + Math.cos(r) * 15, 19 + Math.sin(r) * 15).lineTo(-35 + Math.cos(r + 0.25) * 9, 19 + Math.sin(r + 0.25) * 9).closePath().fill('#c5d6dc').stroke(traco(1.3)) }
  braco.addChild(b)
  const corpo = new Container()
  corpo.addChild(g, fogo, f, braco)
  return montar([sombra(26), pt, pf, corpo], 1, 116, 30, { x: 0, y: -54 }, {
    braco,
    passo: pernadas(pt, pf, (k, x) => { corpo.y = -Math.abs(Math.cos(k)) * 3 * x; corpo.rotation = Math.sin(k) * 0.07 * x }),
    quadro: (t) => {
      fogo.clear()
      const v = Math.sin(t * 7) * 3
      chama(fogo, 0, -36, 40 + Math.sin(t * 11) * 3, v, '#ff6a24')
      chama(fogo, 0, -36, 30 + Math.sin(t * 9) * 3, v * 0.7, '#ffc24a')
      fogo.ellipse(-6, -48, 3, 4.500).ellipse(5, -48, 3, 4.500).fill(TINTA).moveTo(-11, -55).lineTo(-3, -52).moveTo(10, -55).lineTo(2, -52).stroke({ width: 2.200, color: TINTA, cap: 'round' }).moveTo(-5, -40).quadraticCurveTo(0, -44, 5, -40).stroke({ width: 2, color: TINTA, cap: 'round' })
    },
  })
}

function desenharCao(): Figura {
  const patas = [pata(20, -26, 26, 8.500, '#1a1830'), pata(-15, -26, 26, 8.500, '#1a1830'), pata(27, -25, 25, 8.500, '#2b2849'), pata(-8, -25, 25, 8.500, '#2b2849')]
  const nevoa = new Graphics()
  const corpo = new Graphics()
  corpo.moveTo(-24, -46).quadraticCurveTo(4, -58, 30, -46).quadraticCurveTo(40, -36, 33, -22).quadraticCurveTo(10, -14, -16, -20).quadraticCurveTo(-32, -28, -24, -46).fill(grad('#3f3a66', '#17152a')).stroke(traco(2.8))
  corpo.moveTo(2, -30).quadraticCurveTo(6, -22, 12, -20).moveTo(10, -32).quadraticCurveTo(14, -24, 20, -22).stroke({ width: 2, color: '#6a62a8', cap: 'round' })
  const cab = new Container({ position: { x: -26, y: -50 } })
  const queixo = new Graphics({ position: { x: 2, y: 4 } }).moveTo(-32, 0).quadraticCurveTo(-26, 12, 0, 10).lineTo(6, -2).closePath().fill('#1a1830').stroke(traco(2.4)).moveTo(-27, 1).lineTo(-24, -5).lineTo(-21, 2).closePath().moveTo(-17, 2).lineTo(-14, -4).lineTo(-11, 3).closePath().fill('#ffffff').stroke(traco(1.2))
  const c = new Graphics()
  c.moveTo(4, -14).lineTo(12, -36).lineTo(18, -10).closePath().fill('#1f1c38').stroke(traco(2.4)).moveTo(-8, -14).lineTo(-3, -35).lineTo(6, -13).closePath().fill('#3f3a66').stroke(traco(2.4))
  c.moveTo(18, -4).quadraticCurveTo(12, -20, -6, -17).quadraticCurveTo(-18, -12, -36, -6).quadraticCurveTo(-41, 0, -34, 5).quadraticCurveTo(-10, 8, 12, 10).quadraticCurveTo(20, 6, 18, -4).fill(grad('#4d477c', '#211e3c')).stroke(traco(2.8))
  c.ellipse(-37, -3, 4.500, 3.800).fill(TINTA).circle(-38, -4.500, 1.200).fill('#ffffff')
  olho(c, -10, -6, 5.400, '#ff4a4a', 0.3)
  c.moveTo(-18, -13).lineTo(-4, -11).stroke({ width: 3, color: TINTA, cap: 'round' })
  for (const x of [-30, -20]) c.moveTo(x - 3, 5).lineTo(x, 12).lineTo(x + 3, 5.500).closePath().fill('#ffffff').stroke(traco(1.2))
  cab.addChild(queixo, c)
  // Sem sombra no chão: foi ela que ele perdeu.
  return montar([nevoa, patas[0]!, patas[1]!, corpo, patas[2]!, patas[3]!, cab], 1.02, 92, 38, { x: -58, y: -50 }, {
    braco: queixo,
    passo: trote(patas, (k, f) => { corpo.y = -Math.abs(Math.sin(k)) * 4 * f }),
    quadro: (t) => {
      cab.y = -50 + corpo.y + Math.sin(t * 2.4)
      nevoa.clear()
      for (let i = 0; i < 7; i++) {
        const v = Math.sin(t * 3 + i) * 5
        const x = -12 + i * 8.500
        nevoa.moveTo(x - 9, -42).quadraticCurveTo(x - 4, -58 + v * 0.4, x + 9 + v, -70 - (i % 3) * 7 + v).quadraticCurveTo(x + 12, -54, x + 11, -40).closePath().fill({ color: i % 2 ? '#7a5fd0' : '#4a3a8a', alpha: 0.85 })
      }
      nevoa.moveTo(30, -44).bezierCurveTo(50, -46, 54, -62 + Math.sin(t * 4) * 5, 46, -76 + Math.sin(t * 4) * 7).bezierCurveTo(66, -60, 60, -34, 32, -32).closePath().fill('#5a48a8').stroke(traco(2))
    },
  })
}

function desenharPedra(): Figura {
  const bloco = (x: number, y: number, w: number, h: number, tom = 0) => {
    const g = new Graphics({ position: { x, y } })
    const [a, b] = ([['#9a97b0', '#5a5772'], ['#8a92a8', '#4d5368'], ['#a79aa8', '#665a6e']] as const)[tom]!
    g.moveTo(-w * 0.46, -h * 0.32).lineTo(-w * 0.26, -h * 0.5).lineTo(w * 0.3, -h * 0.48).lineTo(w * 0.5, -h * 0.2).lineTo(w * 0.46, h * 0.34).lineTo(w * 0.2, h * 0.5).lineTo(-w * 0.32, h * 0.46).lineTo(-w * 0.5, h * 0.16).closePath().fill(grad(a, b)).stroke(traco(2.8))
    g.moveTo(-w * 0.3, -h * 0.34).lineTo(w * 0.22, -h * 0.34).stroke({ width: 2.6, color: '#ffffff', alpha: 0.3, cap: 'round' })
    return g
  }
  const [pt, pf] = [new Container({ position: { x: 17, y: -24 } }), new Container({ position: { x: -17, y: -24 } })]
  pt.addChild(bloco(0, 12, 27, 26, 1))
  pf.addChild(bloco(0, 12, 28, 26, 2))
  const corpo = new Container()
  const tronco = bloco(0, -56, 80, 68)
  tronco.moveTo(-34, -22).quadraticCurveTo(-20, -40, 4, -35).quadraticCurveTo(24, -38, 34, -18).quadraticCurveTo(20, -26, 10, -21).quadraticCurveTo(0, -14, -10, -22).quadraticCurveTo(-22, -14, -34, -22).fill(grad('#9be05f', '#3f8a3a')).stroke(traco(2))
  for (const [x, y] of [[-16, 8], [12, 14], [22, -6]] as const) tronco.moveTo(x, y).lineTo(x + 8, y + 5).lineTo(x + 5, y + 13).stroke({ width: 2.2, color: '#3a374f', cap: 'round', join: 'round' })
  const cab = bloco(-10, -98, 48, 38, 1)
  olho(cab, -13, 0, 5.800, '#ffcf4a')
  olho(cab, 5, 0, 5.800, '#ffcf4a')
  cab.moveTo(-23, -9).lineTo(-6, -5).moveTo(15, -9).lineTo(-1, -5).stroke({ width: 4, color: TINTA, cap: 'round' }).moveTo(-14, 11).lineTo(8, 11).stroke({ width: 3, color: TINTA, cap: 'round' })
  cab.moveTo(10, -19).quadraticCurveTo(8, -30, 16, -34).moveTo(10, -19).quadraticCurveTo(14, -26, 22, -25).stroke({ width: 3, color: '#4c9a35', cap: 'round' }).circle(17, -35, 4).fill('#ff8fc6').stroke(traco(1.4))
  const outro = new Container({ position: { x: 38, y: -72 } })
  outro.addChild(bloco(8, 14, 24, 28, 2), bloco(10, 42, 32, 30, 1))
  const braco = new Container({ position: { x: -38, y: -70 } })
  braco.addChild(bloco(-8, 14, 24, 28), bloco(-12, 44, 38, 36, 2))
  corpo.addChild(outro, tronco, cab, braco)
  return montar([sombra(52), pt, pf, corpo], 0.98, 124, 50, { x: -52, y: -36 }, {
    braco,
    passo: pernadas(pt, pf, (k, f) => { corpo.y = -Math.abs(Math.cos(k)) * 5 * f; corpo.rotation = Math.sin(k) * 0.05 * f }),
    quadro: (t) => { cab.y = -98 + Math.sin(t * 1.7) * 1.5; outro.rotation = Math.sin(t * 1.7) * 0.05 },
  })
}

function desenharBonde(): Figura {
  const g = new Graphics()
  const rodas = [-46, 0, 46].map((x) => {
    const r = new Graphics({ position: { x, y: -13 } }).circle(0, 0, 13).fill('#2b3440').stroke(traco(3)).circle(0, 0, 5).fill('#e2b45c').stroke(traco(1.8))
    for (let i = 0; i < 4; i++) r.moveTo(0, 0).lineTo(Math.cos(i * 1.571) * 11, Math.sin(i * 1.571) * 11).stroke({ width: 2.2, color: '#8fa3b5' })
    return r
  })
  // teto, carroceria e janelas com passageiros de luz
  g.moveTo(-80, -112).quadraticCurveTo(0, -136, 80, -112).lineTo(76, -103).lineTo(-76, -103).closePath().fill(grad('#7a4a3a', '#3f2118')).stroke(traco(3))
  g.moveTo(-72, -103).lineTo(72, -103).lineTo(74, -20).lineTo(-78, -20).closePath().fill(grad('#ffd35c', '#c98a2a')).stroke(traco(3.2)).rect(-76, -52, 150, 8).fill('#b3261e').rect(-77, -28, 151, 8).fill('#7a4a3a')
  for (const [i, x] of [-22, 14, 50].entries()) {
    g.roundRect(x - 14, -96, 28, 38, 4).fill(grad('#d8fbff', '#4fa8c8')).stroke(traco(2.6))
    g.circle(x, -76, 7).fill({ color: '#ffffff', alpha: 0.75 }).moveTo(x - 11, -59).quadraticCurveTo(x, -74, x + 11, -59).closePath().fill({ color: '#ffffff', alpha: 0.75 }).circle(x - 3, -77, 1.500).circle(x + 3, -77 + (i % 2), 1.500).fill(TINTA)
  }
  // cara na frente
  g.moveTo(-72, -103).lineTo(-44, -103).lineTo(-44, -54).lineTo(-75, -54).closePath().fill('#2a1a2e').stroke(traco(2.6))
  olho(g, -64, -80, 7.500, '#9ff4ff')
  olho(g, -50, -80, 6.500, '#9ff4ff')
  g.moveTo(-74, -93).lineTo(-58, -87).moveTo(-42, -93).lineTo(-54, -87).stroke({ width: 3.6, color: '#ffd35c', cap: 'round' })
  g.circle(-66, -37, 7).fill(grad('#fffbe0', '#ffc24a')).stroke(traco(2.4))
  g.moveTo(-82, -20).lineTo(-36, -20).lineTo(-44, -3).lineTo(-92, -3).closePath().fill(grad('#9fb0bc', '#4d5b68')).stroke(traco(2.8))
  for (let i = 0; i < 5; i++) g.moveTo(-84 + i * 9, -20).lineTo(-81 + i * 9, -9).lineTo(-76 + i * 9, -20).closePath().fill('#fff6df').stroke(traco(1.4))
  const sino = new Container({ position: { x: -52, y: -124 } })
  sino.addChild(new Graphics().moveTo(-12, 6).quadraticCurveTo(-11, -14, 0, -15).quadraticCurveTo(11, -14, 12, 6).closePath().fill(grad('#fff0b0', '#d9932a')).stroke(traco(2.4)).circle(0, 9, 3.6).fill('#a8641c').stroke(traco(1.6)))
  const faiscas = new Graphics()
  const corpo = new Container()
  corpo.addChild(faiscas, sino, g)
  return montar([sombra(88), ...rodas, corpo], 0.98, 158, 84, { x: -72, y: -76 }, {
    braco: sino,
    passo: (k, f) => { rodas.forEach((r) => { r.rotation = -k * 1.2 }); corpo.y = -Math.abs(Math.sin(k * 2)) * 2 * f },
    quadro: (t) => {
      corpo.rotation = Math.sin(t * 2) * 0.008
      faiscas.clear().moveTo(30, -122).lineTo(56, -156).stroke({ width: 7, color: TINTA, cap: 'round' }).moveTo(30, -122).lineTo(56, -156).stroke({ width: 3.4, color: '#8fa3b5', cap: 'round' })
      if (Math.sin(t * 9) > 0.2) for (let i = 0; i < 4; i++) { const a = t * 13 + i * 1.6; faiscas.moveTo(56, -156).lineTo(56 + Math.cos(a) * 9, -156 + Math.sin(a) * 9).lineTo(56 + Math.cos(a + 0.4) * 15, -156 + Math.sin(a + 0.4) * 15).stroke({ width: 2.4, color: '#9ff4ff', cap: 'round' }) }
    },
  })
}

function desenharMula(): Figura {
  const claro = '#8a4a30'
  const patas = [pata(44, -58, 58, 11, '#4a2418', '#ffb347'), pata(-34, -58, 58, 11, '#4a2418', '#ffb347'), pata(56, -56, 56, 12, claro, '#ffd35c'), pata(-22, -56, 56, 12, claro, '#ffd35c')]
  const cauda = new Graphics()
  const corpo = new Graphics()
  corpo.moveTo(-48, -112).quadraticCurveTo(-42, -96, -20, -98).quadraticCurveTo(20, -108, 56, -96).quadraticCurveTo(76, -84, 68, -58).quadraticCurveTo(40, -38, 0, -44).quadraticCurveTo(-32, -40, -46, -58).quadraticCurveTo(-60, -84, -66, -112).closePath().fill(grad('#b5643e', '#54271a')).stroke(traco(3.4))
  corpo.moveTo(-14, -94).quadraticCurveTo(20, -103, 52, -92).stroke({ width: 5, color: '#ffffff', alpha: 0.16, cap: 'round' })
  // arreio com moedas
  corpo.moveTo(-54, -80).quadraticCurveTo(-34, -66, -12, -97).stroke({ width: 9, color: TINTA }).moveTo(-54, -80).quadraticCurveTo(-34, -66, -12, -97).stroke({ width: 5, color: '#c93a30' })
  for (const [x, y] of [[-49, -77], [-38, -73], [-27, -78], [-19, -88]] as const) corpo.circle(x, y + 5, 4.500).fill('#ffd35c').stroke(traco(1.6))
  corpo.moveTo(0, -104).quadraticCurveTo(18, -110, 34, -103).lineTo(40, -74).quadraticCurveTo(18, -68, -4, -75).closePath().fill(grad('#c93a30', '#7a1f28')).stroke(traco(2.6)).moveTo(-3, -80).quadraticCurveTo(18, -73, 39, -79).stroke({ width: 3.4, color: '#ffd35c' })
  corpo.ellipse(-57, -112, 13, 6).fill('#ffb347').stroke(traco(3))
  const cabeca = new Container({ position: { x: -57, y: -112 } })
  const fogo = new Graphics()
  cabeca.addChild(fogo)
  return montar([sombra(78, 8), cauda, patas[0]!, patas[1]!, corpo, patas[2]!, patas[3]!, cabeca], 1, 204, 76, { x: -58, y: -146 }, {
    braco: cabeca,
    passo: trote(patas, (k, f) => { corpo.y = -Math.abs(Math.sin(k)) * 7 * f }),
    quadro: (t) => {
      cabeca.y = -112 + corpo.y
      fogo.clear()
      const v = Math.sin(t * 6) * 7
      // o fogo toma a forma da cabeça que ela não tem
      const cabecaDeFogo = (k: number, cor: string) => fogo.moveTo(13 * k, 2).quadraticCurveTo(24 * k, -30 * k, 14 * k + v * 0.4, -58 * k).quadraticCurveTo(8 * k, -46 * k, 2 * k, -50 * k).quadraticCurveTo(2 * k + v * 0.3, -66 * k, -8 * k + v * 0.5, -74 * k).quadraticCurveTo(-10 * k, -58 * k, -18 * k, -52 * k).quadraticCurveTo(-34 * k, -44 * k, -46 * k, -26 * k).quadraticCurveTo(-48 * k, -14 * k, -36 * k, -14 * k).quadraticCurveTo(-22 * k, -20 * k, -16 * k, -14 * k).quadraticCurveTo(-14 * k, -4, -13 * k, 2).closePath().fill(cor)
      cabecaDeFogo(1.1, TINTA)
      cabecaDeFogo(1.02, '#ff5a1c')
      cabecaDeFogo(0.8, '#ff9a2e')
      cabecaDeFogo(0.55, '#ffe08a')
      fogo.ellipse(-16, -36, 4, 5.500).fill('#ffffff').circle(-17, -35, 2).fill(TINTA)
      for (const [x, y, k] of [[20, -6, 32], [32, 4, 28], [44, 12, 24]] as const) { chama(fogo, x, y, k + Math.sin(t * 8 + x) * 6, 14 + Math.sin(t * 5 + x) * 5, '#ff7a2e'); chama(fogo, x, y, (k + Math.sin(t * 9 + x) * 4) * 0.55, 8, '#ffd35c') }
      cauda.clear()
      cauda.y = corpo.y
      const w = Math.sin(t * 4) * 9
      for (const [k, c] of [[1.12, TINTA], [1, '#ff5a1c'], [0.68, '#ffb347'], [0.36, '#ffe9a0']] as const) cauda.moveTo(64, -90).bezierCurveTo(92 * k, -96, 108 * k, -72 + w, 100 * k, -36 + w).bezierCurveTo(90 * k, -48 + w, 82, -58, 66, -72).closePath().fill(c)
      for (const p of [patas[2]!, patas[3]!]) chama(cauda, p.x - 2, 0 - corpo.y, 15 + Math.sin(t * 12 + p.x) * 4, 8, '#ff9a2e')
    },
  })
}

export function desenharMonstroDaLadeira(especie: MonstroDaLadeira): Figura {
  return { gato: desenharGato, lampiao: desenharLampiao, cao: desenharCao, pedra: desenharPedra, bonde: desenharBonde, mula: desenharMula }[especie]()
}

// ── Cenário: ladeira do centro antigo, à noite ───────────────────────────────

export function desenharCeu(L: number, chao: number) {
  const g = new Graphics().rect(0, 0, L, chao).fill(grad('#141a45', '#8a4f86'))
  for (let i = 0; i < 70; i++) g.circle(ruido(i, 1) * L, ruido(i, 2) * chao * 0.62, 0.7 + ruido(i, 3) * 1.2).fill({ color: '#ffffff', alpha: 0.35 + ruido(i, 4) * 0.6 })
  const x = L * 0.78
  g.circle(x, 44, 28).fill(grad('#fff8dc', '#ffdf9a')).circle(x - 9, 36, 5).circle(x + 10, 50, 6.5).circle(x + 5, 32, 3.5).fill({ color: '#e0b86a', alpha: 0.4 })
  return g
}

/** Silhueta distante da cidade alta, com a torre do elevador; repete a cada L. */
export function desenharHorizonte(L: number, chao: number) {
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
export function desenharCasario(L: number, chao: number) {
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

export function desenharPoste(chao: number) {
  const c = new Container()
  const g = new Graphics()
  g.rect(-3, chao - 104, 6, 104).fill('#2a3b43').stroke(traco(2)).roundRect(-9, chao - 9, 18, 9, 2).fill('#3a525c').stroke(traco(2)).ellipse(0, chao - 60, 6, 3.5).fill('#3a525c').stroke(traco(1.6))
  g.moveTo(-10, chao - 112).lineTo(-14, chao - 136).lineTo(14, chao - 136).lineTo(10, chao - 112).closePath().fill(grad('#fff6cf', '#ffb84a')).stroke(traco(2.4)).moveTo(-18, chao - 135).lineTo(18, chao - 135).lineTo(6, chao - 147).lineTo(-6, chao - 147).closePath().fill('#2a3b43').stroke(traco(2)).rect(-8, chao - 112, 16, 6).fill('#3a525c').stroke(traco(1.8))
  c.addChild(g)
  return { tocha: c, quadro: () => {} }
}
