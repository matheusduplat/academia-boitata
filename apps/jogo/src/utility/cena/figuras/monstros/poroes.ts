import { Container, Graphics } from 'pixi.js'
import { bezier, chama, grad, membro, montar, olho, perna, pernadas, sombra, TINTA, traco, type Figura } from '../tracos'

function desenharRato(): Figura {
  const pernaT = perna(6, -20, 20, 8, '#3f3750', '#d98f95', -1)
  const pernaF = perna(-7, -20, 20, 8, '#5a5070', '#f0a9ad', -1)
  const cauda = new Graphics({ position: { x: 13, y: -18 } })
  cauda.moveTo(0, 0).bezierCurveTo(22, 10, 36, -2, 30, -26).bezierCurveTo(28, -34, 20, -30, 22, -24)
  cauda.stroke({ width: 8.5, color: TINTA, cap: 'round' }).moveTo(0, 0).bezierCurveTo(22, 10, 36, -2, 30, -26).bezierCurveTo(28, -34, 20, -30, 22, -24).stroke({ width: 4.4, color: '#e39aa0', cap: 'round' })
  const corpo = new Graphics()
  corpo.moveTo(-12, -48).quadraticCurveTo(-24, -26, -16, -14).quadraticCurveTo(0, -6, 17, -14).quadraticCurveTo(24, -30, 11, -50).closePath().fill(grad('#7d7196', '#443a58')).stroke(traco())
  corpo.ellipse(-7, -24, 9, 12).fill('#b3a6c4')
  corpo.moveTo(-15, -40).quadraticCurveTo(-3, -34, -4, -14).lineTo(15, -14).quadraticCurveTo(22, -30, 12, -48).lineTo(-9, -48).closePath().fill(grad('#8f5f3c', '#54341f')).stroke(traco(2))
  corpo.moveTo(2, -40).lineTo(9, -34).moveTo(9, -40).lineTo(2, -34).stroke({ width: 2, color: '#d9b48a', cap: 'round' })
  const cab = new Container({ position: { x: -4, y: -46 } })
  const c = new Graphics()
  for (const [x, y, k] of [[13, -28, 13], [-11, -30, 12]] as const) c.circle(x, y, k).fill(grad('#7d7196', '#51466a')).stroke(traco()).circle(x - 1, y + 1, k * 0.6).fill('#f0a9ad')
  c.moveTo(16, -14).quadraticCurveTo(14, -34, -6, -31).quadraticCurveTo(-18, -28, -36, -8).quadraticCurveTo(-40, -2, -33, 0).quadraticCurveTo(-12, 8, 9, 2).quadraticCurveTo(17, -2, 16, -14).fill(grad('#8a7da5', '#51466a')).stroke(traco())
  for (const x of [-1, 5, 11]) c.moveTo(x - 4, -29).lineTo(x + 3, -39).lineTo(x + 5, -27).closePath().fill('#51466a').stroke(traco(1.8))
  c.circle(-36, -5, 4.6).fill('#ff8f9a').stroke(traco(2)).circle(-37.500, -6.500, 1.300).fill('#ffffff')
  olho(c, -13, -14, 5.600, '#ffe14f')
  c.moveTo(-22, -21).lineTo(-6, -19).stroke({ width: 3.4, color: TINTA, cap: 'round' })
  c.moveTo(-30, 0).lineTo(-29, 8).lineTo(-24, 8).lineTo(-23, 1).closePath().fill('#fff6df').stroke(traco(1.6)).moveTo(-26.500, 1).lineTo(-26.500, 7.500).stroke({ width: 1, color: TINTA })
  c.moveTo(-28, -5).lineTo(-46, -13).moveTo(-28, -2).lineTo(-47, 0).moveTo(-26, 1).lineTo(-43, 9).stroke({ width: 1.4, color: '#d8cee6', cap: 'round' })
  cab.addChild(c)
  const lenco = new Graphics().moveTo(-17, -46).quadraticCurveTo(-2, -38, 15, -47).lineTo(17, -39).quadraticCurveTo(-2, -29, -18, -38).closePath().fill(grad('#ef5a4a', '#a3261f')).stroke(traco(2))
  lenco.moveTo(14, -42).lineTo(30, -36).lineTo(24, -31).lineTo(29, -25).lineTo(13, -36).closePath().fill('#c93a30').stroke(traco(2))
  const braco = new Container({ position: { x: -8, y: -36 } })
  const b = new Graphics()
  membro(b, [0, 0, -14, 8], 7, '#7d7196')
  b.moveTo(-17, 3).lineTo(-34, -14).quadraticCurveTo(-34, -21, -28, -20).lineTo(-12, -3).closePath().fill(grad('#f4f8fa', '#9fb0bc')).stroke(traco(2)).moveTo(-20, 5).lineTo(-9, -5).stroke({ width: 6.5, color: TINTA, cap: 'round' }).moveTo(-20, 5).lineTo(-9, -5).stroke({ width: 3.4, color: '#d9a94c', cap: 'round' })
  b.circle(-13, 8, 4.8).fill('#f0a9ad').stroke(traco(2))
  braco.addChild(b)
  return montar([sombra(28), cauda, pernaT, pernaF, corpo, cab, lenco, braco], 1.02, 88, 28, { x: -36, y: -50 }, {
    braco,
    passo: pernadas(pernaT, pernaF, (k, f) => { corpo.y = lenco.y = -Math.abs(Math.cos(k)) * 2.5 * f }),
    quadro: (t) => { cauda.rotation = Math.sin(t * 3.4) * 0.2; cab.rotation = Math.sin(t * 2.6) * 0.05; cab.y = -46 + Math.sin(t * 5) * 1 + corpo.y },
  })
}

function desenharMorcego(): Figura {
  const voo = new Container()
  const asa = (s: number) => {
    const a = new Graphics({ position: { x: s * 11, y: -6 } })
    a.moveTo(0, 2).quadraticCurveTo(s * 14, -36, s * 34, -40).quadraticCurveTo(s * 58, -30, s * 64, -2).quadraticCurveTo(s * 52, -6, s * 48, 10).quadraticCurveTo(s * 38, -2, s * 30, 15).quadraticCurveTo(s * 20, 2, s * 4, 16).closePath().fill(grad(s < 0 ? '#b06ad0' : '#8a4bab', '#43205e')).stroke(traco(2.8))
    a.moveTo(0, 2).quadraticCurveTo(s * 14, -36, s * 34, -40).lineTo(s * 48, 10).moveTo(s * 34, -40).lineTo(s * 30, 15).stroke({ width: 2.6, color: '#2f1445', cap: 'round', join: 'round' })
    a.moveTo(s * 34, -40).lineTo(s * 36, -50).stroke({ width: 5, color: TINTA, cap: 'round' }).moveTo(s * 34, -40).lineTo(s * 36, -49).stroke({ width: 2.4, color: '#fff3d6', cap: 'round' })
    return a
  }
  const [e, d] = [asa(-1), asa(1)]
  const c = new Graphics()
  for (const s of [-1, 1]) c.moveTo(s * 15, -14).quadraticCurveTo(s * 24, -34, s * 18, -48).quadraticCurveTo(s * 6, -38, s * 3, -20).closePath().fill(grad('#b06ad0', '#6b3a88')).stroke(traco()).moveTo(s * 14, -18).quadraticCurveTo(s * 18, -30, s * 16, -39).quadraticCurveTo(s * 9, -32, s * 8, -20).closePath().fill('#f2a6c8')
  for (const x of [-6, 6]) c.moveTo(x - 4, 19).lineTo(x - 5, 28).lineTo(x - 1, 23).lineTo(x + 1, 29).lineTo(x + 3, 19).closePath().fill('#e2b45c').stroke(traco(1.6))
  c.ellipse(0, 0, 21, 22).fill(grad('#b775d6', '#6b3a88')).stroke(traco(2.8))
  c.moveTo(-14, 6).lineTo(-9, 13).lineTo(-5, 8).lineTo(0, 15).lineTo(5, 8).lineTo(9, 13).lineTo(14, 6).quadraticCurveTo(12, 19, 0, 20).quadraticCurveTo(-12, 19, -14, 6).fill('#ead0f5')
  olho(c, -9, -5, 7, '#ffe14f')
  olho(c, 7, -5, 7, '#ffe14f')
  c.moveTo(-18, -14).lineTo(-4, -9).moveTo(16, -14).lineTo(2, -9).stroke({ width: 3.4, color: TINTA, cap: 'round' })
  c.moveTo(-9, 4).quadraticCurveTo(-1, 9, 8, 4).quadraticCurveTo(-1, 14, -9, 4).fill('#4a0c24').stroke(traco(1.6)).moveTo(-7, 5).lineTo(-5, 13).lineTo(-2, 7).closePath().moveTo(1, 7).lineTo(4, 13).lineTo(6, 5).closePath().fill('#ffffff').stroke(traco(1.2))
  voo.addChild(e, d, c)
  return montar([sombra(22), voo], 1, 118, 34, { x: -14, y: -66 }, {
    quadro: (t) => { const f = Math.sin(t * 12); e.rotation = f * 0.5; d.rotation = -f * 0.5; e.scale.y = d.scale.y = 0.88 + f * 0.14; voo.y = -64 - f * 4 + Math.sin(t * 2) * 5; voo.rotation = Math.sin(t * 1.5) * 0.05 },
  })
}

function desenharVela(): Figura {
  const pernaT = perna(7, -17, 17, 6, '#a97a35', '#7d5626', -1)
  const pernaF = perna(-7, -17, 17, 6, '#d6a24a', '#a97a35', -1)
  const g = new Graphics()
  g.moveTo(26, -20).quadraticCurveTo(44, -24, 37, -38).quadraticCurveTo(30, -42, 28, -30).stroke({ width: 9, color: TINTA, cap: 'round' }).moveTo(26, -20).quadraticCurveTo(44, -24, 37, -38).quadraticCurveTo(30, -42, 28, -30).stroke({ width: 4.6, color: '#e2b45c', cap: 'round' })
  g.moveTo(-32, -26).quadraticCurveTo(-28, -13, 0, -12).quadraticCurveTo(28, -13, 32, -26).closePath().fill(grad('#ffd98a', '#a8742c')).stroke(traco()).ellipse(0, -26, 32, 8).fill('#f3c469').stroke(traco(2.2))
  g.moveTo(-18, -27).lineTo(-18, -74).quadraticCurveTo(-18, -83, 0, -83).quadraticCurveTo(18, -83, 18, -74).lineTo(18, -27).quadraticCurveTo(0, -20, -18, -27).fill(grad('#fffaf0', '#dcbf8f')).stroke(traco())
  g.moveTo(9, -81).quadraticCurveTo(17, -80, 17, -73).lineTo(17, -27).quadraticCurveTo(12, -25, 7, -24).closePath().fill({ color: '#a87b46', alpha: 0.35 })
  g.moveTo(-18, -72).quadraticCurveTo(-26, -56, -19, -46).quadraticCurveTo(-13, -42, -12, -54).quadraticCurveTo(-10, -64, -5, -63).quadraticCurveTo(0, -62, 1, -66).quadraticCurveTo(6, -72, 9, -58).quadraticCurveTo(11, -46, 16, -52).quadraticCurveTo(21, -60, 18, -74).quadraticCurveTo(0, -90, -18, -72).fill('#ffffff').stroke(traco(2))
  olho(g, -9, -50, 5.600, '#ffcf4a')
  olho(g, 6, -50, 5.600, '#ffcf4a')
  g.moveTo(-16, -58).lineTo(-4, -54).moveTo(13, -58).lineTo(1, -54).stroke({ width: 3, color: TINTA, cap: 'round' })
  g.moveTo(-8, -39).quadraticCurveTo(-1, -43, 6, -39).quadraticCurveTo(5, -30, -1, -30).quadraticCurveTo(-7, -30, -8, -39).fill('#6b1414').stroke(traco(1.8)).moveTo(-6, -39).lineTo(-4, -35).lineTo(-2, -40).moveTo(1, -40).lineTo(3, -35).lineTo(5, -39).fill('#ffffff')
  const braco = new Container({ position: { x: -17, y: -42 } })
  const b = new Graphics()
  membro(b, [0, 0, -13, 9], 6, '#f3e2c0')
  membro(b, [-14, 34, -14, -30], 4, '#8a5a38')
  b.moveTo(-24, -28).lineTo(-4, -28).lineTo(-10, -48).lineTo(-18, -48).closePath().fill(grad('#ffe9a8', '#c08a35')).stroke(traco(2.2)).circle(-14, -51, 3.5).fill('#ffd98a').stroke(traco(1.8)).circle(-14, 9, 4.8).fill('#fff3dc').stroke(traco(2))
  braco.addChild(b)
  const fogo = new Graphics()
  return montar([sombra(28), pernaT, pernaF, fogo, g, braco], 0.96, 124, 30, { x: 0, y: -98 }, {
    braco,
    passo: pernadas(pernaT, pernaF, (k, f) => { g.y = -Math.abs(Math.cos(k)) * 2.5 * f; g.rotation = Math.sin(k) * 0.05 * f }),
    quadro: (t) => {
      fogo.clear()
      fogo.y = g.y
      const v = Math.sin(t * 6) * 5
      chama(fogo, 0, -80, 50 + Math.sin(t * 10) * 5, v, TINTA)
      chama(fogo, 0, -81, 43 + Math.sin(t * 10) * 5, v, '#ff6a24')
      chama(fogo, 0, -81, 30 + Math.sin(t * 12) * 4, v * 0.7, '#ffb347')
      chama(fogo, 0, -81, 17 + Math.sin(t * 14) * 2, v * 0.4, '#fff6cf')
    },
  })
}

function desenharCaixote(): Figura {
  const pata = (x: number, cor: string) => {
    const p = new Graphics({ position: { x, y: -16 } })
    membro(p, [0, 0, 0, 9], 10, cor)
    p.moveTo(-14, 16).quadraticCurveTo(-12, 5, 0, 5).quadraticCurveTo(9, 6, 9, 16).closePath().fill(cor).stroke(traco(2.2))
    for (const d of [-11, -4, 3]) p.moveTo(d - 3, 16).lineTo(d - 1, 10).lineTo(d + 3, 16).closePath().fill('#fff3d6').stroke(traco(1.3))
    return p
  }
  const pernaT = pata(20, '#7a3a5a')
  const pernaF = pata(-20, '#a8527c')
  const g = new Graphics()
  g.roundRect(-41, -64, 82, 52, 5).fill(grad('#b07848', '#66401f')).stroke(traco(3)).rect(16, -62, 23, 48).fill({ color: '#2a1408', alpha: 0.28 })
  for (const y of [-47, -30]) g.moveTo(-39, y).lineTo(39, y).stroke({ width: 2.6, color: '#4b2c18' }).moveTo(-39, y + 2.5).lineTo(39, y + 2.5).stroke({ width: 1.2, color: '#d9a36a', alpha: 0.6 })
  for (const [x, y] of [[-20, -40], [8, -23], [22, -55]] as const) g.ellipse(x, y, 5, 2).stroke({ width: 1.4, color: '#4b2c18' })
  for (const x of [-37, 28]) g.rect(x, -64, 9, 52).fill(grad('#dfe8ea', '#7d8d93')).stroke(traco(2)).circle(x + 4.500, -56, 1.8).circle(x + 4.500, -19, 1.8).fill(TINTA)
  g.roundRect(-9, -52, 18, 20, 4).fill(grad('#ffe08a', '#b87f22')).stroke(traco(2.2)).circle(0, -44, 3.2).fill(TINTA).rect(-1.500, -44, 3, 8).fill(TINTA)
  const boca = new Graphics().moveTo(-40, -64).lineTo(40, -64).lineTo(37, -94).lineTo(-36, -100).closePath().fill('#2a0714')
  boca.ellipse(4, -66, 28, 7).fill('#ffb43a').ellipse(4, -66, 18, 4).fill('#ffe9a0')
  const olhos = new Graphics()
  for (const [x, y] of [[-16, -86], [9, -87]] as const) { membro(olhos, [x + 4, -66, x, y], 4, '#a8527c'); olho(olhos, x, y, 8, '#c8ff6a') }
  const lingua = new Graphics({ position: { x: -12, y: -64 } }).moveTo(-9, -2).quadraticCurveTo(-34, -2, -38, 24).quadraticCurveTo(-34, 40, -24, 30).quadraticCurveTo(-18, 14, 7, 6).closePath().fill(grad('#ff8aa8', '#c93a62')).stroke(traco(2.4))
  lingua.moveTo(-6, 2).quadraticCurveTo(-26, 4, -30, 24).stroke({ width: 2, color: '#8a1c3c', cap: 'round' })
  const dentes = new Graphics()
  for (let i = 0; i < 6; i++) dentes.moveTo(-37 + i * 13, -63).lineTo(-31 + i * 13, -76 - (i % 2) * 3).lineTo(-25 + i * 13, -63).closePath().fill(grad('#ffffff', '#e0c998')).stroke(traco(1.6))
  const tampa = new Graphics({ position: { x: 41, y: -76 } })
  for (let i = 0; i < 6; i++) tampa.moveTo(-78 + i * 13, -3).lineTo(-72 + i * 13, 9 + (i % 2) * 3).lineTo(-66 + i * 13, -3).closePath().fill('#fff3d6').stroke(traco(1.6))
  tampa.moveTo(-86, -2).lineTo(-84, -16).quadraticCurveTo(-42, -32, 2, -16).lineTo(4, -2).closePath().fill(grad('#c98c57', '#7a4c28')).stroke(traco(3)).moveTo(-82, -9).quadraticCurveTo(-42, -23, 0, -9).stroke({ width: 2, color: '#4b2c18' })
  for (const x of [-76, -13]) tampa.moveTo(x, -2).lineTo(x + 1, -20).lineTo(x + 10, -22).lineTo(x + 9, -2).closePath().fill(grad('#dfe8ea', '#7d8d93')).stroke(traco(2))
  const corpo = new Container()
  corpo.addChild(g, boca, olhos, lingua, dentes, tampa)
  return montar([sombra(48), pernaT, pernaF, corpo], 0.94, 134, 44, { x: -32, y: -70 }, {
    braco: tampa,
    passo: pernadas(pernaT, pernaF, (k, f) => { corpo.y = -Math.abs(Math.cos(k)) * 4 * f; corpo.rotation = Math.sin(k) * 0.05 * f }),
    quadro: (t) => { lingua.rotation = Math.sin(t * 3) * 0.12; olhos.y = Math.sin(t * 2.4) * 2; dentes.y = Math.sin(t * 2.3) * 0.6; tampa.y = -92 - Math.abs(Math.sin(t * 2.3)) * 6; tampa.rotation = 0.1 },
  })
}

function desenharZelador(): Figura {
  const corpo = new Container()
  const manto = new Graphics()
  const c = new Graphics()
  // gola, colete e lampião no peito
  c.moveTo(-26, -100).lineTo(32, -100).lineTo(26, -58).quadraticCurveTo(4, -48, -20, -58).closePath().fill(grad('#3a5a78', '#1d3148')).stroke(traco(2.6))
  c.moveTo(3, -98).lineTo(3, -54).stroke({ width: 2, color: TINTA })
  for (const y of [-86, -74, -63]) c.circle(9, y, 2.8).fill('#ffd35c').stroke(traco(1.4))
  c.moveTo(-30, -106).lineTo(4, -84).lineTo(37, -106).lineTo(34, -92).lineTo(5, -74).lineTo(-26, -92).closePath().fill(grad('#8fb7bd', '#4d7681')).stroke(traco(2.4))
  // cabeça
  c.moveTo(-26, -132).quadraticCurveTo(-28, -164, 4, -164).quadraticCurveTo(36, -164, 34, -130).quadraticCurveTo(33, -104, 4, -98).quadraticCurveTo(-24, -104, -26, -132).fill(grad('#d9f2ec', '#8dbcba')).stroke(traco(3))
  c.moveTo(14, -162).quadraticCurveTo(35, -158, 33, -130).quadraticCurveTo(31, -108, 12, -101).quadraticCurveTo(28, -130, 14, -162).fill({ color: '#3f7a86', alpha: 0.35 })
  c.ellipse(-12, -131, 9, 10).ellipse(12, -131, 8, 10).fill('#12222b')
  c.circle(-13, -130, 5).circle(11, -130, 5).fill('#ff4a3a').circle(-14, -131, 2.2).circle(10, -131, 2.2).fill('#ffe0b0')
  c.moveTo(-24, -146).lineTo(-3, -139).moveTo(25, -146).lineTo(5, -139).stroke({ width: 6.5, color: TINTA, cap: 'round' }).moveTo(-24, -146).lineTo(-3, -139).moveTo(25, -146).lineTo(5, -139).stroke({ width: 3.4, color: '#f4fbf8', cap: 'round' })
  c.moveTo(-6, -124).quadraticCurveTo(-14, -118, -7, -116).lineTo(2, -117).stroke({ width: 2.4, color: '#5a8f92', cap: 'round' })
  c.moveTo(-24, -106).quadraticCurveTo(-20, -120, -2, -117).quadraticCurveTo(4, -121, 10, -117).quadraticCurveTo(26, -120, 32, -107).quadraticCurveTo(20, -110, 12, -108).quadraticCurveTo(4, -106, -4, -108).quadraticCurveTo(-14, -110, -24, -106).fill('#f4fbf8').stroke(traco(2))
  // chapéu
  c.moveTo(-40, -152).quadraticCurveTo(4, -170, 48, -150).quadraticCurveTo(48, -143, 40, -143).quadraticCurveTo(4, -158, -34, -144).quadraticCurveTo(-42, -146, -40, -152).fill('#22384f').stroke(traco(2.8))
  c.moveTo(-22, -158).lineTo(-26, -194).quadraticCurveTo(4, -202, 34, -193).lineTo(30, -157).quadraticCurveTo(4, -166, -22, -158).fill(grad('#4a6f92', '#22384f')).stroke(traco(2.8)).moveTo(-22, -162).quadraticCurveTo(4, -170, 30, -161).stroke({ width: 6, color: '#ffd35c' })
  c.moveTo(18, -193).lineTo(25, -184).lineTo(20, -178).stroke({ width: 2.4, color: TINTA, cap: 'round' })
  const braco = new Container({ position: { x: -24, y: -84 } })
  const b = new Graphics()
  membro(b, [0, 0, -20, 20, -40, 12], 16, '#5f8d97')
  b.circle(-46, 10, 10).fill(grad('#d9f2ec', '#8dbcba')).stroke(traco(2.4))
  const chaves = new Graphics({ position: { x: -48, y: 14 } })
  chaves.circle(0, 16, 16).stroke({ width: 9, color: TINTA }).circle(0, 16, 16).stroke({ width: 4.6, color: '#ffd35c' })
  for (const r of [-0.5, 0, 0.5]) {
    const [x, y] = [Math.sin(r) * 28, 18 + Math.cos(r) * 15]
    membro(chaves, [x, y, x * 1.7, y + 32], 4.6, r ? '#e2b45c' : '#ffd35c')
    membro(chaves, [x * 1.7, y + 31, x * 1.7 + 8, y + 30], 3.4, '#ffd35c')
    membro(chaves, [x * 1.55, y + 23, x * 1.55 + 7, y + 22], 3.4, '#ffd35c')
  }
  braco.addChild(chaves, b)
  const outro = new Container({ position: { x: 32, y: -84 } })
  const l = new Graphics()
  membro(l, [0, 0, 12, 18], 14, '#446a75')
  l.circle(14, 22, 8).fill('#a9d3cf').stroke(traco(2.2)).moveTo(14, 26).lineTo(14, 34).stroke({ width: 3, color: TINTA })
  l.roundRect(3, 34, 22, 6, 2).fill('#7d8d93').stroke(traco(2)).roundRect(5, 40, 18, 24, 3).fill(grad('#fff0b0', '#ff9a3c')).stroke(traco(2.2)).roundRect(3, 63, 22, 6, 2).fill('#7d8d93').stroke(traco(2)).moveTo(14, 40).lineTo(14, 63).stroke({ width: 2, color: TINTA })
  outro.addChild(l)
  corpo.addChild(manto, c, outro, braco)
  return montar([sombra(52), corpo], 0.92, 206, 46, { x: 46, y: -36 }, {
    braco,
    quadro: (t) => {
      corpo.y = -8 + Math.sin(t * 1.8) * 5
      corpo.rotation = Math.sin(t * 1.2) * 0.015
      chaves.rotation = Math.sin(t * 2.6) * 0.2
      outro.rotation = Math.sin(t * 1.9) * 0.08
      manto.clear().moveTo(-42, -4)
      for (let i = 0; i < 6; i++) manto.quadraticCurveTo(-35 + i * 15.500, 11 + Math.sin(t * 4 + i) * 6, -26 + i * 15.500, -8 + Math.sin(t * 4 + i * 1.4) * 5)
      manto.quadraticCurveTo(54, -60, 34, -100).lineTo(-26, -100).quadraticCurveTo(-48, -60, -42, -4).fill('#6d99a2').stroke(traco(3))
      manto.moveTo(18, -98).lineTo(33, -98).quadraticCurveTo(50, -60, 48, -10).lineTo(32, -8).quadraticCurveTo(36, -54, 18, -98).fill('#4d7681')
      manto.moveTo(-20, -62).quadraticCurveTo(-28, -36, -26, -14).moveTo(-2, -52).lineTo(-3, -12).moveTo(18, -56).quadraticCurveTo(24, -34, 22, -12).stroke({ width: 2.6, color: '#3f646e', cap: 'round' })
    },
  })
}

function desenharBoitata(): Figura {
  const curvas = [[124, -10, 62, 24, -52, 8, -26, -42], [-26, -42, -4, -82, 108, -48, 86, -106], [86, -106, 66, -150, 2, -142, -34, -148]] as const
  const N = 46
  const base = Array.from({ length: N }, (_, i) => {
    const s = (i / (N - 1)) * 2.999
    return bezier(curvas[Math.floor(s)]!, s % 1)
  })
  const corpo = new Graphics()
  const cabeca = new Container()
  const crina = new Graphics()
  const h = new Graphics()
  // chifres
  for (const [x, k, cor] of [[24, 0.86, '#c9853c'], [8, 1, '#ffd98a']] as const) h.moveTo(x - 8 * k, -34).quadraticCurveTo(x - 2, -62 * k, x + 30 * k, -72 * k).quadraticCurveTo(x + 14 * k, -52 * k, x + 12 * k, -28).closePath().fill(grad('#fff3cf', cor)).stroke(traco(2.8))
  h.moveTo(34, -28).quadraticCurveTo(4, -50, -24, -30).quadraticCurveTo(-46, -26, -70, -6).quadraticCurveTo(-80, 6, -70, 12).quadraticCurveTo(-34, 14, 24, 32).quadraticCurveTo(48, 2, 34, -28).fill(grad('#ff8a3a', '#c9241a')).stroke(traco(3.6))
  h.moveTo(26, -28).quadraticCurveTo(2, -43, -22, -25).quadraticCurveTo(-44, -20, -64, -4).quadraticCurveTo(-30, -14, 22, -12).closePath().fill({ color: '#ffd35c', alpha: 0.6 })
  for (const [x, y] of [[14, 2], [24, 8], [20, -6], [30, -4], [10, 12]] as const) h.moveTo(x + Math.cos(0.3) * 5, y + Math.sin(0.3) * 5).arc(x, y, 5, 0.3, Math.PI - 0.3).stroke({ width: 2, color: '#8a1410', cap: 'round' })
  h.ellipse(-66, -1, 3.5, 2.4).fill(TINTA).moveTo(-52, -9).quadraticCurveTo(-44, -14, -38, -10).stroke({ width: 2.4, color: '#8a1410', cap: 'round' })
  h.circle(-14, -11, 15).fill('#fffbe0').stroke(traco(3.2)).circle(-15, -11, 9.500).fill(grad('#ffe14f', '#ff5a1c')).ellipse(-16, -11, 2.8, 8.500).fill(TINTA).circle(-9, -17, 3.600).fill('#ffffff')
  h.moveTo(-36, -22).quadraticCurveTo(-16, -34, 6, -24).lineTo(4, -17).quadraticCurveTo(-14, -26, -34, -14).closePath().fill('#8a1410').stroke(traco(2.4))
  const queixo = new Graphics({ pivot: { x: 18, y: 16 }, position: { x: 18, y: 16 } })
  queixo.moveTo(-62, 12).quadraticCurveTo(-54, 36, -18, 36).quadraticCurveTo(14, 42, 26, 26).lineTo(18, 10).closePath().fill(grad('#d9381e', '#7a120f')).stroke(traco(3.2))
  queixo.moveTo(-56, 13).quadraticCurveTo(-34, 29, 8, 24).lineTo(10, 10).closePath().fill('#4a0c14').moveTo(-40, 18).quadraticCurveTo(-24, 14, 2, 20).quadraticCurveTo(-20, 28, -40, 18).fill('#ff7a8a')
  for (const [x, a] of [[-52, 13], [-38, 10], [-24, 9], [-10, 8]] as const) queixo.moveTo(x - 4.500, 17).lineTo(x - 1, 17 - a).lineTo(x + 4.500, 18).closePath().fill('#fff3d6').stroke(traco(1.6))
  const presas = new Graphics()
  for (const [x, a] of [[-62, 21], [-46, 13], [-32, 12], [-18, 11], [-4, 9]] as const) presas.moveTo(x - 5.500, 8).quadraticCurveTo(x - 3, 8 + a * 0.6, x + 1, 9 + a).quadraticCurveTo(x + 4, 8 + a * 0.6, x + 5.500, 10).closePath().fill(grad('#ffffff', '#e8cf98')).stroke(traco(1.8))
  cabeca.addChild(crina, queixo, h, presas)

  return montar([sombra(112, 32), corpo, cabeca], 0.96, 226, 84, { x: -66, y: -142 }, {
    braco: queixo,
    quadro: (t) => {
      const pts = base.map((p, i) => ({ x: p.x + Math.sin(t * 2 + i * 0.3) * 4, y: p.y + (i > 9 ? Math.sin(t * 1.7 + i * 0.26) * 3.5 : 0), r: Math.min(27, 6 + i * 1.35) }))
      corpo.clear()
      for (let i = 8; i < N - 2; i += 2) {
        const p = pts[i]!
        const k = 24 + (i % 4) * 5 + Math.sin(t * 9 + i) * 7
        chama(corpo, p.x + (i < 14 ? -7 : 7), p.y - p.r * 0.72, k + 6, Math.sin(t * 6 + i) * 6 + 6, TINTA)
        chama(corpo, p.x + (i < 14 ? -7 : 7), p.y - p.r * 0.7, k, Math.sin(t * 6 + i) * 6 + 6, i % 4 ? '#ff8a2e' : '#ffc24a')
      }
      for (const p of pts) corpo.circle(p.x, p.y, p.r + 3.6)
      corpo.fill(TINTA)
      for (const p of pts) corpo.circle(p.x, p.y, p.r)
      corpo.fill('#a81f16')
      for (const p of pts) corpo.circle(p.x - 1, p.y - p.r * 0.1, p.r * 0.86)
      corpo.fill('#e8461f')
      for (const p of pts) corpo.circle(p.x - 1, p.y - p.r * 0.3, p.r * 0.6)
      corpo.fill('#ff7a2c')
      for (const p of pts) corpo.circle(p.x - 1, p.y - p.r * 0.48, p.r * 0.3)
      corpo.fill('#ffc24a')
      // escamas ao longo do lado de baixo
      for (let i = 5; i < N - 3; i++) { const p = pts[i]!; const k = p.r * 0.3; corpo.moveTo(p.x + Math.cos(0.2) * k, p.y + p.r * 0.5 + Math.sin(0.2) * k).arc(p.x, p.y + p.r * 0.5, k, 0.2, Math.PI - 0.2).stroke({ width: 1.8, color: '#7a120f', alpha: 0.75, cap: 'round' }) }
      // A lenda diz que ele brilha com a luz dos olhos que comeu.
      for (let i = 7; i < N - 5; i += 4) {
        const p = pts[i]!
        const pisca = Math.sin(t * 1.3 + i * 2.1) > 0.96 ? 0.12 : 1
        const k = p.r * 0.36
        corpo.ellipse(p.x, p.y - 1, k, k * pisca).fill('#fffbe0').stroke(traco(2)).ellipse(p.x - 1, p.y - 1, k * 0.6, k * 0.6 * pisca).fill('#ff9a2c').circle(p.x - 1.500, p.y - 1, k * 0.3 * pisca).fill(TINTA)
      }
      const fim = pts[N - 1]!
      cabeca.position.set(fim.x - 8, fim.y)
      cabeca.rotation = Math.sin(t * 1.6) * 0.05
      crina.clear()
      const juba = [[22, -28, 50], [36, -16, 52], [44, 2, 46], [38, 20, 36], [2, -34, 32]] as const
      for (const [x, y, k] of juba) chama(crina, x, y, k + 7 + Math.sin(t * 8 + x) * 8, 18 + Math.sin(t * 5 + y) * 7, TINTA)
      for (const [x, y, k] of juba) chama(crina, x, y, k + Math.sin(t * 8 + x) * 8, 18 + Math.sin(t * 5 + y) * 7, '#ff6a24')
      for (const [x, y, k] of juba) chama(crina, x, y, (k + Math.sin(t * 9 + x) * 6) * 0.6, 11, '#ffd35c')
    },
  })
}

export const MONSTROS_DOS_POROES = {
  rato: desenharRato, morcego: desenharMorcego, vela: desenharVela, caixote: desenharCaixote, zelador: desenharZelador, boitata: desenharBoitata,
}
