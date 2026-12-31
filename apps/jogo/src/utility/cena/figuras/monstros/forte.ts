import { Container, Graphics } from 'pixi.js'
import { chama, grad, membro, montar, olho, perna, pernadas, ruido, sombra, TINTA, traco, type Figura } from '../tracos'

function desenharSiri(): Figura {
  const patas = [-26, -14, 14, 26].map((x, i) => {
    const s = Math.sign(x)
    const p = new Graphics({ position: { x, y: -20 } })
    return membro(p, [0, 0, s * (12 + (i % 2) * 3), -5, s * (17 + (i % 2) * 3), 18], 5.5, i % 2 ? '#a8402c' : '#c4553c')
  })
  const corpo = new Container()
  const casca = new Graphics()
  // a casca é um pedaço da muralha
  casca.moveTo(-44, -26).quadraticCurveTo(-46, -46, -30, -56).lineTo(30, -56).quadraticCurveTo(46, -46, 44, -26).quadraticCurveTo(0, -4, -44, -26).fill(grad('#e8785a', '#9c3524')).stroke(traco(3))
  for (const x of [-30, -10, 10]) casca.roundRect(x, -70, 18, 17, 3).fill(grad('#c9c2b0', '#7d7768')).stroke(traco(2.4))
  casca.roundRect(-34, -57, 66, 9, 3).fill('#a59d8a').stroke(traco(2.2))
  casca.moveTo(-34, -40).quadraticCurveTo(-20, -46, 0, -46).stroke({ width: 4, color: '#ffffff', alpha: 0.25, cap: 'round' })
  for (const [x, y] of [[22, -36], [30, -28], [14, -26]] as const) casca.circle(x, y, 3.4).fill('#ffd9b0').stroke(traco(1.4))
  casca.moveTo(-22, -20).quadraticCurveTo(-12, -14, -2, -18).stroke({ width: 2.8, color: TINTA, cap: 'round' })
  for (const x of [-22, -4]) { casca.moveTo(x, -34).lineTo(x - 2, -42).stroke({ width: 7, color: TINTA, cap: 'round' }).moveTo(x, -34).lineTo(x - 2, -42).stroke({ width: 3, color: '#c4553c', cap: 'round' }); olho(casca, x - 2, -40, 7, '#ffe14f') }
  casca.moveTo(-34, -50).lineTo(-20, -45).moveTo(8, -50).lineTo(-3, -45).stroke({ width: 3.6, color: TINTA, cap: 'round' })
  const garra = (x: number, y: number, k: number) => {
    const c = new Container({ position: { x, y } })
    const g = membro(new Graphics(), [0, 0, -14 * k, -10, -20 * k, -24], 8, '#c4553c')
    g.moveTo(-14 * k, -22).quadraticCurveTo(-2 * k, -44, -20 * k, -58).quadraticCurveTo(-20 * k, -44, -26 * k, -40).quadraticCurveTo(-36 * k, -44, -40 * k, -54).quadraticCurveTo(-48 * k, -30, -28 * k, -20).closePath().fill(grad('#ff9a78', '#b8432e')).stroke(traco(2.8))
    c.addChild(g)
    return c
  }
  const [frente, tras] = [garra(-34, -30, 1), garra(34, -30, -0.8)]
  corpo.addChild(tras, casca, frente)
  return montar([sombra(48), ...patas, corpo], 0.98, 76, 46, { x: -58, y: -66 }, {
    braco: frente,
    passo: (k, f) => { patas.forEach((p, i) => { p.rotation = Math.sin(k * 1.5 + i * 1.6) * 0.35 * f }); corpo.y = -Math.abs(Math.sin(k * 1.5)) * 3 * f },
    quadro: (t) => { tras.rotation = Math.sin(t * 2.2) * 0.12; casca.y = Math.sin(t * 2) * 1.2 },
  })
}

function desenharGaivota(): Figura {
  const voo = new Container()
  const asa = (s: number, claro: string, escuro: string) => {
    const a = new Graphics({ position: { x: 6 + s * 5, y: -8 } })
    a.moveTo(-8, 4).quadraticCurveTo(0, -30, 22, -46).quadraticCurveTo(44, -54, 58, -44).lineTo(48, -36).lineTo(54, -28).lineTo(42, -24).lineTo(46, -14).lineTo(33, -13).lineTo(34, -3).quadraticCurveTo(16, 10, -4, 10).closePath().fill(grad(claro, escuro)).stroke(traco(2.6))
    a.moveTo(4, -6).quadraticCurveTo(18, -26, 42, -36).moveTo(10, 2).quadraticCurveTo(22, -12, 38, -18).stroke({ width: 2, color: '#56708c', alpha: 0.7, cap: 'round' })
    return a
  }
  const [longe, perto] = [asa(1, '#9fb8d0', '#4e6784'), asa(0, '#f2f8ff', '#8fabc8')]
  const g = new Graphics()
  g.moveTo(26, -4).lineTo(50, -8).lineTo(46, 1).lineTo(52, 8).lineTo(26, 8).closePath().fill('#7d99b6').stroke(traco(2.4))
  g.moveTo(-22, -6).quadraticCurveTo(-8, -18, 14, -12).quadraticCurveTo(34, -6, 32, 4).quadraticCurveTo(14, 20, -10, 14).quadraticCurveTo(-26, 8, -22, -6).fill(grad('#ffffff', '#a9c2da')).stroke(traco(2.8))
  g.circle(-24, -16, 15).fill(grad('#ffffff', '#c5d8ea')).stroke(traco(2.8))
  g.moveTo(-36, -18).quadraticCurveTo(-54, -18, -58, -6).quadraticCurveTo(-48, -8, -36, -9).closePath().fill(grad('#ffd35c', '#e08a2a')).stroke(traco(2.4)).moveTo(-37, -13).lineTo(-52, -11).stroke({ width: 1.8, color: TINTA })
  olho(g, -28, -19, 5.4, '#7ff0ff')
  g.moveTo(-37, -27).lineTo(-22, -23).stroke({ width: 3, color: TINTA, cap: 'round' })
  // lenço de marujo e alga
  g.moveTo(-22, -2).quadraticCurveTo(-12, 0, -8, -10).lineTo(-3, -4).quadraticCurveTo(-10, 8, -22, 6).closePath().fill('#c93a30').stroke(traco(2)).moveTo(-12, 3).lineTo(-6, 15).lineTo(-1, 5).closePath().fill('#c93a30').stroke(traco(1.8))
  g.moveTo(12, 12).quadraticCurveTo(8, 22, 14, 30).moveTo(18, 11).quadraticCurveTo(22, 20, 18, 26).stroke({ width: 3.4, color: '#4c9a6a', cap: 'round' })
  voo.addChild(longe, g, perto)
  return montar([sombra(24), voo], 0.96, 112, 34, { x: -54, y: -70 }, {
    quadro: (t) => { const f = Math.sin(t * 8); longe.rotation = -0.2 + f * 0.45; perto.rotation = f * 0.5; longe.scale.y = perto.scale.y = 0.85 + f * 0.25; voo.y = -62 - f * 5 + Math.sin(t * 1.6) * 5; voo.rotation = Math.sin(t * 1.3) * 0.06 },
  })
}

function desenharPolvora(): Figura {
  const [pt, pf] = [perna(9, -18, 18, 7, '#4a2e1c', '#2a1a12', -1), perna(-9, -18, 18, 7, '#6b4428', '#3a2518', -1)]
  const corpo = new Container()
  const g = new Graphics()
  g.moveTo(-26, -20).quadraticCurveTo(-37, -48, -26, -78).lineTo(26, -78).quadraticCurveTo(37, -48, 26, -20).quadraticCurveTo(0, -13, -26, -20).fill(grad('#c98247', '#6b3a1e')).stroke(traco(3))
  for (const x of [-14, 0, 14]) g.moveTo(x, -78).quadraticCurveTo(x * 1.4, -48, x, -18).stroke({ width: 2, color: '#4a2612' })
  g.ellipse(0, -78, 26, 8).fill('#a8683a').stroke(traco(2.6))
  for (const y of [-68, -32]) g.moveTo(-31, y).quadraticCurveTo(0, y + 9, 31, y).stroke({ width: 10, color: TINTA }).moveTo(-31, y).quadraticCurveTo(0, y + 9, 31, y).stroke({ width: 5.4, color: '#8fa3b5' })
  olho(g, -15, -52, 6.6, '#ff9a2e')
  olho(g, 5, -52, 6.6, '#ff9a2e')
  g.moveTo(-26, -62).lineTo(-9, -57).moveTo(16, -62).lineTo(-1, -57).stroke({ width: 3.8, color: TINTA, cap: 'round' })
  g.moveTo(-20, -42).lineTo(-13, -37).lineTo(-7, -42).lineTo(-1, -37).lineTo(6, -42).lineTo(11, -38).stroke({ width: 3, color: TINTA, cap: 'round', join: 'round' })
  const pavio = new Graphics()
  const braco = new Container({ position: { x: -29, y: -46 } })
  const b = membro(new Graphics(), [0, 0, -13, 5, -19, -5], 6, '#6b4428')
  b.circle(-23, -14, 12).fill(grad('#5d6b7a', '#1c242e')).stroke(traco(2.6)).circle(-27, -18, 3).fill({ color: '#ffffff', alpha: 0.6 })
  braco.addChild(b)
  corpo.addChild(pavio, g, braco)
  return montar([sombra(32), pt, pf, corpo], 1, 110, 34, { x: -52, y: -60 }, {
    braco,
    passo: pernadas(pt, pf, (k, f) => { corpo.y = -Math.abs(Math.cos(k)) * 4 * f; corpo.rotation = Math.sin(k) * 0.08 * f }),
    quadro: (t) => {
      const v = Math.sin(t * 3) * 3
      pavio.clear()
      for (const [w, c] of [[8, TINTA], [4, '#e6d3a8']] as const) pavio.moveTo(4, -80).quadraticCurveTo(2, -96, 14 + v, -102).stroke({ width: w, color: c, cap: 'round' })
      chama(pavio, 14 + v, -98, 22 + Math.sin(t * 13) * 4, Math.sin(t * 8) * 4, '#ff6a24')
      chama(pavio, 14 + v, -99, 12 + Math.sin(t * 11) * 3, 1, '#ffe08a')
      for (let i = 0; i < 4; i++) { const k = (t * 1.6 + i * 0.25) % 1; pavio.circle(14 + v + Math.cos(i * 2.3) * 20 * k, -104 - Math.sin(i * 1.7 + 1) * 18 * k, 2 * (1 - k)).fill('#ffd35c') }
    },
  })
}

function desenharSentinela(): Figura {
  const [pt, pf] = [perna(9, -34, 34, 9, '#5b6b78', '#2f3a44', -1), perna(-8, -34, 34, 9, '#8fa3b5', '#4d5b68', -1)]
  const corpo = new Container()
  const g = new Graphics()
  // capa rasgada
  g.moveTo(-12, -84).quadraticCurveTo(30, -84, 36, -22).lineTo(28, -30).lineTo(23, -16).lineTo(15, -28).lineTo(6, -18).lineTo(0, -34).closePath().fill(grad('#2f6b7a', '#16343f')).stroke(traco(2.6))
  g.moveTo(-20, -82).quadraticCurveTo(0, -90, 20, -82).quadraticCurveTo(25, -58, 14, -36).lineTo(-16, -36).quadraticCurveTo(-26, -58, -20, -82).fill(grad('#c5d3de', '#5d7082')).stroke(traco(2.8))
  g.moveTo(-3, -84).quadraticCurveTo(-9, -60, -4, -37).stroke({ width: 2.4, color: '#3d4d5c' }).rect(-18, -44, 34, 8).fill('#7a4a30').stroke(traco(2)).roundRect(-7, -46, 11, 11, 2).fill('#ffd35c').stroke(traco(1.8))
  g.circle(-20, -78, 9).fill(grad('#dce7ef', '#6f8496')).stroke(traco(2.4)).circle(20, -78, 9).fill(grad('#a9bccb', '#4d5f70')).stroke(traco(2.4))
  // morrião com o vazio dentro
  const cab = new Container({ position: { x: -4, y: -88 } })
  const casco = new Graphics()
  casco.ellipse(-2, -12, 15, 15).fill('#081119').stroke(traco(2.6))
  casco.moveTo(-26, -20).quadraticCurveTo(-14, -26, 0, -25).quadraticCurveTo(14, -26, 24, -20).quadraticCurveTo(12, -48, -1, -48).quadraticCurveTo(-16, -48, -26, -20).fill(grad('#dce7ef', '#64788a')).stroke(traco(2.8))
  casco.moveTo(-18, -34).quadraticCurveTo(-4, -64, 18, -38).quadraticCurveTo(2, -50, -18, -34).fill('#c93a30').stroke(traco(2.2))
  const luz = new Graphics()
  cab.addChild(casco, luz)
  const braco = new Container({ position: { x: -20, y: -72 } })
  const b = new Graphics()
  b.moveTo(-12, 40).lineTo(-12, -58).stroke({ width: 8, color: TINTA, cap: 'round' }).moveTo(-12, 40).lineTo(-12, -58).stroke({ width: 3.8, color: '#8a5a34', cap: 'round' })
  b.moveTo(-12, -84).lineTo(-6, -60).lineTo(-18, -60).closePath().fill('#eef6fa').stroke(traco(2.2)).moveTo(-17, -58).quadraticCurveTo(-36, -60, -34, -40).quadraticCurveTo(-26, -48, -16, -44).closePath().fill(grad('#eef6fa', '#8fa3b5')).stroke(traco(2.2))
  membro(b, [0, 0, -4, 12, -12, 15], 8, '#8fa3b5').circle(-12, 15, 6).fill('#5d7082').stroke(traco(2.2))
  braco.addChild(b)
  corpo.addChild(g, cab, braco)
  return montar([sombra(32), pt, pf, corpo], 0.96, 140, 34, { x: -34, y: -128 }, {
    braco,
    passo: pernadas(pt, pf, (k, f) => { corpo.y = -Math.abs(Math.cos(k)) * 3 * f }),
    quadro: (t) => {
      cab.y = -88 + Math.sin(t * 1.8) * 1.6
      const v = 0.75 + Math.sin(t * 5) * 0.25
      luz.clear().ellipse(-9, -12, 3.6, 5).ellipse(4, -12, 3.6, 5).fill({ color: '#7ff0ff', alpha: v })
      for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; luz.circle(-2 + Math.sin(t * 2 + i * 2) * 6, -4 - k * -8, 2.4 * (1 - k)).fill({ color: '#7ff0ff', alpha: 0.5 * (1 - k) }) }
    },
  })
}

function desenharCapitao(): Figura {
  const [pt, pf] = [perna(13, -42, 42, 12, '#1d2b45', '#120f1a', -1), new Graphics({ position: { x: -11, y: -42 } })]
  // perna de pau
  membro(pf, [0, 0, 0, 14], 12, '#2a3f63').moveTo(-5, 16).lineTo(5, 16).lineTo(3, 42).lineTo(-3, 42).closePath().fill(grad('#b57b48', '#6b4428')).stroke(traco(2.4))
  const corpo = new Container()
  const g = new Graphics()
  g.moveTo(-26, -112).quadraticCurveTo(4, -122, 30, -110).quadraticCurveTo(40, -70, 46, -24).lineTo(34, -32).lineTo(26, -18).lineTo(14, -34).lineTo(-6, -34).lineTo(-18, -20).lineTo(-32, -30).quadraticCurveTo(-32, -76, -26, -112).fill(grad('#34588c', '#16243f')).stroke(traco(3.2))
  g.moveTo(-14, -114).lineTo(10, -114).lineTo(6, -44).lineTo(-14, -44).closePath().fill(grad('#e8dcc0', '#a08e6a')).stroke(traco(2.4))
  g.moveTo(-14, -112).quadraticCurveTo(-8, -76, -18, -40).moveTo(10, -112).quadraticCurveTo(14, -76, 8, -40).stroke({ width: 4.4, color: '#ffd35c', cap: 'round' })
  for (const y of [-96, -80, -64]) g.circle(-20, y, 3).circle(17, y, 3).fill('#ffd35c').stroke(traco(1.4))
  g.rect(-28, -60, 64, 9).fill('#5a3320').stroke(traco(2.2)).roundRect(-10, -63, 16, 15, 3).fill('#ffd35c').stroke(traco(2.2))
  for (const x of [-26, 30]) { g.ellipse(x, -108, 14, 7).fill('#ffd35c').stroke(traco(2.4)); for (let i = -2; i <= 2; i++) g.moveTo(x + i * 5, -103).lineTo(x + i * 5, -95).stroke({ width: 2.6, color: '#d9932a', cap: 'round' }) }
  const cab = new Container({ position: { x: -4, y: -118 } })
  const barba = new Graphics()
  const c = new Graphics()
  c.ellipse(-2, -18, 21, 22).fill(grad('#a8e6d8', '#4f9a94')).stroke(traco(2.8))
  olho(c, -12, -20, 6, '#d8fff4')
  c.ellipse(7, -20, 8, 7).fill('#120f1a').stroke(traco(2)).moveTo(-22, -34).lineTo(18, -24).stroke({ width: 3, color: '#120f1a' }).moveTo(-20, -29).lineTo(-7, -25).stroke({ width: 3.4, color: TINTA, cap: 'round' })
  c.moveTo(-22, -14).quadraticCurveTo(-30, -10, -22, -7).fill('#7cc7bb').stroke(traco(2.2))
  // chapéu de bicos com craca
  c.moveTo(-42, -32).quadraticCurveTo(-26, -40, 0, -40).quadraticCurveTo(26, -40, 40, -32).quadraticCurveTo(34, -58, 18, -60).quadraticCurveTo(4, -76, -14, -62).quadraticCurveTo(-36, -58, -42, -32).fill(grad('#2b3a5e', '#0f1626')).stroke(traco(3)).moveTo(-37, -36).quadraticCurveTo(-24, -46, 0, -46).quadraticCurveTo(24, -46, 35, -36).stroke({ width: 3.4, color: '#ffd35c', cap: 'round' })
  c.circle(-3, -55, 7).fill('#fff6df').stroke(traco(2)).circle(-5.500, -56, 1.700).circle(-0.500, -56, 1.700).fill(TINTA).rect(-5, -51, 4, 3).fill('#fff6df').stroke(traco(1))
  for (const [x, y, r] of [[24, -50, 4.500], [30, -44, 3.500]] as const) c.circle(x, y, r).fill('#d8cbb0').stroke(traco(1.8)).circle(x, y, r * 0.4).fill(TINTA)
  cab.addChild(c, barba)
  const braco = new Container({ position: { x: -30, y: -102 } })
  const b = membro(new Graphics(), [0, 0, -14, 20, -28, 18], 13, '#2a4a78')
  b.moveTo(-30, 14).quadraticCurveTo(-62, -14, -58, -66).quadraticCurveTo(-46, -28, -22, 6).closePath().fill(grad('#f4fbff', '#8fb0c5')).stroke(traco(2.8)).circle(-29, 16, 9).fill('#7cc7bb').stroke(traco(2.4)).moveTo(-42, 14).quadraticCurveTo(-32, 2, -18, 8).stroke({ width: 8, color: TINTA, cap: 'round' }).moveTo(-42, 14).quadraticCurveTo(-32, 2, -18, 8).stroke({ width: 4, color: '#ffd35c', cap: 'round' })
  braco.addChild(b)
  corpo.addChild(g, cab, braco)
  return montar([sombra(50), pt, pf, corpo], 0.96, 192, 50, { x: -86, y: -152 }, {
    braco,
    passo: pernadas(pt, pf, (k, f) => { corpo.y = -Math.abs(Math.cos(k)) * 4 * f; corpo.rotation = Math.sin(k) * 0.04 * f }),
    quadro: (t) => {
      cab.y = -118 + Math.sin(t * 1.6) * 2
      barba.clear()
      // a barba é feita de tentáculos
      for (let i = 0; i < 5; i++) {
        const [x, v] = [-16 + i * 7, Math.sin(t * 2.4 + i * 0.9) * 5]
        for (const [w, cor] of [[9, TINTA], [5, i % 2 ? '#3f8a86' : '#5fb3a8']] as const) barba.moveTo(x, -6).bezierCurveTo(x - 3, 6, x + v, 14, x + v * 1.4 - 3, 24 - Math.abs(i - 2) * 4).stroke({ width: w, color: cor, cap: 'round' })
      }
    },
  })
}

function desenharIpupiara(): Figura {
  const cauda = new Graphics()
  const corpo = new Graphics()
  corpo.moveTo(-34, -132).quadraticCurveTo(10, -156, 44, -124).quadraticCurveTo(68, -84, 60, -34).quadraticCurveTo(54, -6, 10, -4).quadraticCurveTo(-34, -4, -40, -36).quadraticCurveTo(-50, -92, -34, -132).fill(grad('#3fae9c', '#134a5a')).stroke(traco(3.6))
  // barriga clara e escamas
  corpo.moveTo(-34, -112).quadraticCurveTo(-4, -118, 4, -84).quadraticCurveTo(10, -40, -4, -8).quadraticCurveTo(-34, -8, -38, -38).quadraticCurveTo(-44, -80, -34, -112).fill(grad('#e6f2c4', '#8fbf9a'))
  for (let i = 0; i < 5; i++) corpo.moveTo(-38 + i, -96 + i * 18).quadraticCurveTo(-16, -88 + i * 18, 4, -96 + i * 18).stroke({ width: 2.4, color: '#5f9a86', cap: 'round' })
  for (let i = 0; i < 16; i++) { const [x, y] = [16 + (i % 4) * 11 + (Math.floor(i / 4) % 2) * 5, -112 + Math.floor(i / 4) * 24 + ruido(i, 3) * 4]; corpo.moveTo(x - 5, y).arc(x, y, 5, Math.PI, 0, true).stroke({ width: 2, color: '#0f3a48', cap: 'round' }) }
  // barbatana das costas
  const crista = new Graphics()
  const braco = new Container({ position: { x: -30, y: -112 } })
  const garra = (g: Graphics, x: number, y: number) => { for (const [dx, dy] of [[-13, 4], [-9, 13], [1, 16]] as const) g.moveTo(x + dx * 0.4 - 3, y + dy * 0.3).lineTo(x + dx * 1.5, y + dy * 1.5).lineTo(x + dx * 0.4 + 5, y + dy * 0.5).closePath().fill('#fff6df').stroke(traco(1.8)) }
  const b = membro(new Graphics(), [0, 0, -26, 22, -48, 6], 19, '#2f9488')
  garra(b, -52, 6)
  b.circle(-50, 6, 13).fill('#3fae9c').stroke(traco(2.8)).moveTo(-14, 16).quadraticCurveTo(-18, 44, -34, 36).quadraticCurveTo(-32, 26, -30, 22).closePath().fill({ color: '#ff9a78', alpha: 0.95 }).stroke(traco(2.4))
  braco.addChild(b)
  const outro = membro(new Graphics({ position: { x: 34, y: -106 } }), [0, 0, 20, 30, 6, 56], 18, '#1c6a70')
  garra(outro, 4, 58)
  const cabeca = new Container({ position: { x: -8, y: -140 } })
  const h = new Graphics()
  h.moveTo(28, -8).quadraticCurveTo(34, -44, -4, -54).quadraticCurveTo(-38, -54, -56, -26).quadraticCurveTo(-68, -8, -54, -2).lineTo(20, 12).closePath().fill(grad('#5cc9b2', '#1f7478')).stroke(traco(3.4))
  h.moveTo(18, -40).quadraticCurveTo(-6, -52, -34, -40).stroke({ width: 5, color: '#ffffff', alpha: 0.22, cap: 'round' })
  h.ellipse(-55, -15, 3, 2.2).fill(TINTA)
  h.circle(-22, -26, 13).fill('#fff3b0').stroke(traco(3)).circle(-24, -25, 8).fill(grad('#ffd35c', '#ff6a3a')).ellipse(-25, -25, 2.600, 7).fill(TINTA).circle(-18, -31, 3.200).fill('#ffffff')
  h.moveTo(-42, -38).lineTo(-8, -34).stroke({ width: 6, color: TINTA, cap: 'round' })
  // orelha de barbatana
  h.moveTo(14, -24).lineTo(46, -46).lineTo(40, -26).lineTo(54, -16).lineTo(38, -8).lineTo(42, 6).lineTo(14, -4).closePath().fill(grad('#ff9a78', '#c4453c')).stroke(traco(2.8)).moveTo(18, -18).lineTo(40, -36).moveTo(18, -14).lineTo(46, -15).stroke({ width: 2, color: '#8a2a2a', cap: 'round' })
  const queixo = new Graphics({ pivot: { x: 14, y: 2 }, position: { x: 14, y: 2 } })
  queixo.moveTo(-52, -4).quadraticCurveTo(-48, 20, -18, 22).quadraticCurveTo(14, 24, 24, 6).lineTo(18, -6).closePath().fill(grad('#2f9488', '#134a5a')).stroke(traco(3)).moveTo(-46, -3).quadraticCurveTo(-26, 12, 10, 6).lineTo(10, -6).closePath().fill('#4a0c24')
  for (const x of [-42, -30, -18, -6]) queixo.moveTo(x - 4, 2).lineTo(x - 1, -8).lineTo(x + 4, 4).closePath().fill('#fff6df').stroke(traco(1.5))
  const presas = new Graphics()
  for (const [x, a] of [[-52, 15], [-38, 11], [-25, 11], [-12, 9]] as const) presas.moveTo(x - 5, -4).lineTo(x, -3 + a).lineTo(x + 5, -3).closePath().fill('#ffffff').stroke(traco(1.7))
  // bigodes de bagre
  const bigodes = new Graphics()
  cabeca.addChild(bigodes, queixo, h, presas)
  const agua = new Graphics()
  return montar([sombra(96, 12), cauda, outro, crista, corpo, braco, cabeca, agua], 1.02, 204, 74, { x: -64, y: -150 }, {
    braco,
    passo: (k, f) => { corpo.rotation = Math.sin(k) * 0.03 * f; cabeca.rotation = Math.sin(k + 1) * 0.04 * f },
    quadro: (t) => {
      const v = Math.sin(t * 2)
      cabeca.y = -140 + v * 3
      queixo.rotation = 0.06 + Math.sin(t * 1.6) * 0.06
      outro.rotation = v * 0.06
      cauda.clear()
      const w = Math.sin(t * 2.2) * 10
      for (const [k, cor] of [[42, TINTA], [35, '#1f7478']] as const) cauda.moveTo(34, -28).bezierCurveTo(88, -2, 124, -20, 122 + w * 0.4, -62).stroke({ width: k, color: cor, cap: 'round' })
      cauda.moveTo(110 + w * 0.4, -66).quadraticCurveTo(92 + w, -104, 104 + w, -126).quadraticCurveTo(118 + w * 0.6, -112, 124 + w * 0.5, -98).quadraticCurveTo(140 + w * 0.6, -116, 160 + w, -112).quadraticCurveTo(158 + w, -84, 136 + w * 0.4, -62).closePath().fill(grad('#ff9a78', '#c4453c')).stroke(traco(3))
      crista.clear().moveTo(14, -142)
      for (let i = 0; i < 5; i++) { const [y, x] = [-138 + i * 25, 42 + Math.sin(i * 0.8) * 20]; crista.lineTo(x + 36 + Math.sin(t * 3 + i) * 4, y - 14).lineTo(x + 12, y + 12) }
      crista.lineTo(40, -30).closePath().fill(grad('#ff9a78', '#c4453c')).stroke(traco(2.8))
      bigodes.clear()
      for (const [y, s] of [[0, 1], [6, -1]] as const) for (const [k, cor] of [[6.5, TINTA], [3, '#ffd98a']] as const) bigodes.moveTo(-48, y).bezierCurveTo(-66, y + 12, -72 + v * 4 * s, y + 28, -62 + v * 7 * s, y + 42).stroke({ width: k, color: cor, cap: 'round' })
      // espuma em volta da base
      agua.clear()
      for (let i = 0; i < 9; i++) agua.ellipse(-46 + i * 15, -1 + Math.sin(t * 3 + i * 1.3) * 2, 12, 5.5 + Math.sin(t * 2.6 + i) * 1.5)
      agua.fill({ color: '#d8f6ff', alpha: 0.75 })
    },
  })
}

export const MONSTROS_DO_FORTE = {
  siri: desenharSiri, gaivota: desenharGaivota, polvora: desenharPolvora, sentinela: desenharSentinela, capitao: desenharCapitao, ipupiara: desenharIpupiara,
}
