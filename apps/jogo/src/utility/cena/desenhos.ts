import type { EspecieInimigo, Materia } from '@boitata/combate'
import { Container, Graphics } from 'pixi.js'
import { aparencia, COR_MATERIA } from '@/utility/enumsAndObject/visual'

export interface Figura {
  raiz: Container
  altura: number
  /** De onde saem os feitiços e onde fica o brilho. */
  ponta: { x: number; y: number }
  /** Parte que se ergue ao lançar um feitiço. */
  braco?: Container
  /** Movimento próprio da figura, chamado a cada quadro. */
  quadro?: (t: number) => void
}

const TINTA = '#150f1c'
const traco = (width = 2.6) => ({ width, color: TINTA, join: 'round', cap: 'round' }) as const
const sombra = (g: Graphics, r: number) => g.ellipse(0, 0, r, r * 0.2).fill({ color: 0x000000, alpha: 0.38 })

function montar(partes: Container[], escala: number, altura: number, ponta: { x: number; y: number }, extra: Partial<Figura> = {}): Figura {
  const raiz = new Container()
  const dentro = new Container({ scale: escala })
  dentro.addChild(...partes)
  raiz.addChild(dentro)
  return { raiz, altura: altura * escala, ponta: { x: ponta.x * escala, y: ponta.y * escala }, ...extra }
}

// ── Alunos ───────────────────────────────────────────────────────────────────

function cabelo(g: Graphics, cor: string, estilo: number, atras: boolean) {
  if (atras) {
    if (estilo === 0) g.moveTo(-16, -78).quadraticCurveTo(-26, -56, -19, -40).quadraticCurveTo(-8, -36, 2, -46).lineTo(8, -84).closePath()
    else if (estilo === 1) for (const [x, y, r] of [[-15, -72, 10], [-13, -86, 11], [0, -93, 12], [13, -88, 10], [-8, -62, 8]] as const) g.circle(x, y, r)
    else if (estilo === 2) g.moveTo(-17, -66).quadraticCurveTo(-22, -92, 2, -93).lineTo(4, -70).closePath()
    else g.moveTo(-14, -80).quadraticCurveTo(-28, -64, -20, -48).quadraticCurveTo(-25, -40, -18, -32).quadraticCurveTo(-11, -40, -13, -50).lineTo(0, -80).closePath()
    g.fill(cor).stroke(traco())
    if (estilo === 1) for (const [x, y, r] of [[-14, -73, 9], [-12, -85, 10], [0, -91, 11], [11, -86, 9]] as const) g.circle(x, y, r).fill(cor)
    return
  }
  if (estilo === 1) {
    for (const [x, y, r] of [[-9, -85, 8], [2, -88, 9], [12, -84, 7]] as const) g.circle(x, y, r)
    g.fill(cor)
  } else {
    g.moveTo(-17, -66).quadraticCurveTo(-21, -92, 2, -92).quadraticCurveTo(20, -92, 19, -76)
    if (estilo === 2) g.quadraticCurveTo(8, -84, -6, -80).quadraticCurveTo(-12, -76, -11, -66)
    else g.quadraticCurveTo(12, -78, 6, -84).quadraticCurveTo(-2, -76, -11, -74).lineTo(-12, -62)
    g.closePath().fill(cor).stroke(traco(2))
  }
  g.moveTo(-8, -88).quadraticCurveTo(0, -92, 8, -88).stroke({ width: 2.5, color: '#ffffff', alpha: 0.16, cap: 'round' })
}

/** A base fica em y = 0 e a figura olha para a direita. */
export function desenharAluno(materia: Materia, id: string, nome: string, mestre: boolean): Figura {
  const { pele, cabelo: corCabelo, penteado } = aparencia(id, nome)
  const cor = COR_MATERIA[materia]
  const barra = mestre ? '#ffd76a' : cor

  const chao = sombra(new Graphics(), 28)

  const costas = new Container()
  const capa = new Graphics().moveTo(-6, -56).quadraticCurveTo(-32, -34, -33, -5).quadraticCurveTo(-22, -1, -12, -4).lineTo(4, -54).closePath().fill(cor).stroke(traco())
  capa.moveTo(-8, -50).quadraticCurveTo(-25, -30, -26, -6).lineTo(-12, -5).lineTo(2, -50).closePath().fill({ color: '#000000', alpha: 0.28 })

  const corpo = new Graphics()
  corpo.ellipse(-7, -2, 8, 5).ellipse(10, -2, 9, 5).fill('#4a3022').stroke(traco(2))
  corpo.moveTo(-20, -6).quadraticCurveTo(-18, -40, -9, -56).lineTo(11, -56).quadraticCurveTo(20, -38, 23, -6).quadraticCurveTo(2, 2, -20, -6).fill('#34507f').stroke(traco())
  corpo.moveTo(5, -55).lineTo(11, -55).quadraticCurveTo(19, -38, 22, -7).quadraticCurveTo(16, -4, 8, -3).quadraticCurveTo(11, -32, 5, -55).fill('#4a6ca6')
  corpo.moveTo(-17, -8).quadraticCurveTo(-15, -30, -10, -44).moveTo(-6, -5).lineTo(-4, -26).stroke({ width: 2, color: '#22365c', cap: 'round' })
  corpo.moveTo(-20, -9).quadraticCurveTo(2, -1, 23, -9).stroke({ width: 4, color: barra, cap: 'round' })
  corpo.moveTo(-15, -33).quadraticCurveTo(2, -26, 18, -34).lineTo(19, -28).quadraticCurveTo(2, -19, -16, -27).closePath().fill('#5b3a26').stroke(traco(1.8))
  corpo.roundRect(1, -32, 8, 8, 2).fill('#ffd76a').stroke(traco(1.5))
  corpo.moveTo(-10, -56).lineTo(3, -42).lineTo(13, -56).closePath().fill(cor).stroke(traco(1.8))

  // A cabeça gira pelo pescoço.
  const cabeca = new Container({ pivot: { x: 1, y: -56 }, position: { x: 1, y: -56 } })
  const nuca = new Graphics()
  cabelo(nuca, corCabelo, penteado, true)
  const rosto = new Graphics()
  rosto.roundRect(-4, -62, 10, 9, 3).fill(pele).circle(-13, -70, 5).fill(pele).stroke(traco(2))
  rosto.moveTo(-14, -74).quadraticCurveTo(-13, -90, 3, -90).quadraticCurveTo(19, -89, 19, -72).quadraticCurveTo(18, -56, 3, -55).quadraticCurveTo(-13, -56, -14, -74).fill(pele).stroke(traco())
  rosto.moveTo(-12, -68).quadraticCurveTo(-9, -57, 3, -56).quadraticCurveTo(-3, -62, -5, -74).closePath().fill({ color: '#000000', alpha: 0.12 })
  rosto.ellipse(5, -72, 3.4, 5).ellipse(14, -72, 3, 5).fill('#ffffff').ellipse(6, -71.500, 2.4, 4).ellipse(14.800, -71.500, 2.2, 4).fill(TINTA).circle(7, -73.500, 1.1).circle(15.600, -73.500, 1).fill('#ffffff')
  rosto.moveTo(1, -80).quadraticCurveTo(5, -82, 8, -80).moveTo(12, -80).quadraticCurveTo(15, -82, 17, -80).stroke({ width: 2, color: corCabelo, cap: 'round' })
  rosto.moveTo(8, -62).quadraticCurveTo(11, -60, 14, -63).stroke({ width: 1.8, color: '#4a1f16', cap: 'round' })
  rosto.circle(2, -65, 2.6).circle(16, -65, 2).fill({ color: '#ff7a6a', alpha: 0.3 })
  const frente = new Graphics()
  if (materia !== 'alquimia') cabelo(frente, corCabelo, penteado, false)
  if (materia === 'runas') {
    frente.moveTo(-16, -80).quadraticCurveTo(2, -88, 20, -80).lineTo(20, -75).quadraticCurveTo(2, -83, -16, -74).closePath().fill(barra).stroke(traco(1.8))
    frente.moveTo(9, -87).lineTo(13, -81).lineTo(9, -75).lineTo(5, -81).closePath().fill('#ffffff').stroke(traco(1.5))
  } else if (materia === 'alquimia') {
    frente.moveTo(-14, -80).quadraticCurveTo(-13, -106, -25, -112).quadraticCurveTo(4, -118, 19, -82).closePath().fill('#2f7a6a').stroke(traco())
    frente.moveTo(3, -108).quadraticCurveTo(14, -100, 18, -83).lineTo(8, -82).quadraticCurveTo(10, -98, 3, -108).fill('#46a08a')
    frente.moveTo(-14, -84).quadraticCurveTo(3, -90, 18, -84).lineTo(19, -79).quadraticCurveTo(3, -85, -15, -78).closePath().fill(barra).stroke(traco(1.6))
    frente.moveTo(-25, -76).quadraticCurveTo(2, -90, 30, -77).quadraticCurveTo(2, -70, -25, -76).fill('#27665a').stroke(traco())
  }
  if (mestre && materia !== 'alquimia') frente.moveTo(-9, -92).lineTo(-9, -103).lineTo(-3, -97).lineTo(2, -106).lineTo(7, -97).lineTo(13, -103).lineTo(13, -92).quadraticCurveTo(2, -96, -9, -92).fill('#ffd76a').stroke(traco(2))
  cabeca.addChild(nuca, rosto, frente)

  // Braço da frente, com o objeto de cada matéria; gira pelo ombro.
  const braco = new Container({ position: { x: 11, y: -47 } })
  const b = new Graphics()
  const cajado = (g: Graphics, x: number) => g.moveTo(x, 44).lineTo(x + 2, -34).stroke({ width: 7.5, color: TINTA, cap: 'round' }).moveTo(x, 44).lineTo(x + 2, -34).stroke({ width: 4, color: '#8a5a38', cap: 'round' })
  let ponta = { x: 0, y: 0 }
  if (materia === 'runas') {
    const g = cajado(new Graphics(), -34)
    g.position.set(11, -47)
    g.roundRect(-41, -50, 18, 18, 4).fill('#8fa3b5').stroke(traco()).moveTo(-32, -47).lineTo(-32, -35).moveTo(-36, -43).lineTo(-32, -47).lineTo(-28, -43).stroke({ width: 2.4, color: cor, cap: 'round' })
    costas.addChild(g)
    b.moveTo(0, 0).lineTo(12, 12).stroke({ width: 13, color: TINTA, cap: 'round' }).moveTo(0, 0).lineTo(12, 12).stroke({ width: 8.5, color: '#4a6ca6', cap: 'round' })
    b.moveTo(3, -8).lineTo(29, -8).quadraticCurveTo(31, 22, 16, 32).quadraticCurveTo(1, 22, 3, -8).fill('#e9efe8').stroke(traco(3))
    b.moveTo(7, -4).lineTo(25, -4).quadraticCurveTo(26, 18, 16, 26).quadraticCurveTo(6, 18, 7, -4).fill('#2f63b8')
    b.moveTo(16, 0).lineTo(16, 20).moveTo(10, 7).lineTo(16, 0).lineTo(22, 7).moveTo(11, 14).lineTo(21, 14).stroke({ width: 2.6, color: '#d6ecff', cap: 'round', join: 'round' })
    ponta = { x: 27, y: -40 }
  } else {
    cajado(b, 17)
    b.moveTo(0, 0).lineTo(14, 12).stroke({ width: 13, color: TINTA, cap: 'round' }).moveTo(0, 0).lineTo(14, 12).stroke({ width: 8.5, color: '#4a6ca6', cap: 'round' })
    b.circle(18, 13, 5).fill(pele).stroke(traco(2))
    if (materia === 'elementos') {
      b.moveTo(10, -32).quadraticCurveTo(6, -46, 13, -50).moveTo(28, -32).quadraticCurveTo(32, -46, 25, -50).stroke({ width: 6, color: TINTA, cap: 'round' }).moveTo(10, -32).quadraticCurveTo(6, -46, 13, -50).moveTo(28, -32).quadraticCurveTo(32, -46, 25, -50).stroke({ width: 3, color: '#ffd76a', cap: 'round' })
      b.moveTo(19, -60).lineTo(27, -46).lineTo(19, -32).lineTo(11, -46).closePath().fill('#ff7a4c').stroke(traco(2.2)).moveTo(19, -60).lineTo(27, -46).lineTo(19, -46).closePath().fill('#ffc48a')
      ponta = { x: 30, y: -93 }
    } else {
      b.roundRect(15, -56, 9, 10, 2).fill('#cfe6dd').stroke(traco(2)).circle(19.500, -40, 11).fill('#d6f0e4').stroke(traco(2.4))
      b.moveTo(9.500, -40).quadraticCurveTo(19, -36, 29.500, -41).arc(19.500, -40, 9.500, 0, Math.PI).closePath().fill('#8fe04f').circle(16, -45, 2.5).fill('#ffffff')
      ponta = { x: 31, y: -87 }
    }
  }
  braco.addChild(b)
  const fase = id.length + nome.charCodeAt(0)
  return montar([chao, capa, costas, corpo, cabeca, braco], 1.12, mestre ? 108 : materia === 'alquimia' ? 112 : 98, ponta, {
    braco,
    quadro: (t) => {
      capa.skew.x = Math.sin(t * 1.9 + fase) * 0.05
      cabeca.rotation = Math.sin(t * 1.5 + fase) * 0.035
      cabeca.y = -56 + Math.sin(t * 2.6 + fase) * 0.9
    },
  })
}

// ── Inimigos ─────────────────────────────────────────────────────────────────

const bezier = (p: readonly number[], t: number) => {
  const u = 1 - t
  const [a, b, c, d] = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
  return { x: a * p[0]! + b * p[2]! + c * p[4]! + d * p[6]!, y: a * p[1]! + b * p[3]! + c * p[5]! + d * p[7]! }
}
const chama = (g: Graphics, x: number, y: number, h: number, vento: number, cor: string) =>
  g.moveTo(x - h * 0.32, y).quadraticCurveTo(x - h * 0.36, y - h * 0.5, x + vento, y - h).quadraticCurveTo(x + h * 0.4, y - h * 0.45, x + h * 0.32, y).quadraticCurveTo(x, y + h * 0.16, x - h * 0.32, y).fill(cor)

function desenharBoitata(): Figura {
  const curvas = [[118, -12, 60, 20, -44, 6, -22, -38], [-22, -38, -4, -74, 100, -46, 80, -98], [80, -98, 62, -140, 4, -136, -34, -138]] as const
  const base = Array.from({ length: 40 }, (_, i) => {
    const s = (i / 39) * 2.999
    return bezier(curvas[Math.floor(s)]!, s % 1)
  })
  const chao = new Graphics().ellipse(30, -2, 104, 20).fill({ color: 0x000000, alpha: 0.4 })
  const corpo = new Graphics()
  const cabeca = new Container()
  const crina = new Graphics()
  const h = new Graphics()
  h.moveTo(22, -26).quadraticCurveTo(-20, -44, -58, -8).quadraticCurveTo(-72, 4, -66, 10).quadraticCurveTo(-30, 14, 20, 28).quadraticCurveTo(38, 0, 22, -26).fill('#e8431f').stroke(traco(3.4))
  h.moveTo(20, -22).quadraticCurveTo(-18, -38, -54, -6).quadraticCurveTo(-20, -12, 24, -4).closePath().fill('#ff8a3a')
  h.moveTo(-10, -33).quadraticCurveTo(-4, -56, 16, -58).quadraticCurveTo(8, -44, 14, -30).closePath().fill('#ffd35c').stroke(traco(2.6))
  h.circle(-58, 0, 2.4).fill(TINTA)
  h.circle(-16, -12, 13).fill('#fffbe0').stroke(traco(3)).circle(8, -12, 7).fill('#fffbe0').stroke(traco(2.4))
  h.ellipse(-19, -11, 4, 9).ellipse(6, -12, 2.4, 5).fill('#b3120c').ellipse(-19.500, -11, 1.8, 7).fill(TINTA).circle(-14, -17, 3).fill('#ffffff')
  h.moveTo(-34, -22).lineTo(-6, -29).stroke({ width: 5, color: TINTA, cap: 'round' })
  const queixo = new Graphics()
  queixo.moveTo(-56, 10).quadraticCurveTo(-46, 30, -14, 30).quadraticCurveTo(12, 34, 20, 22).lineTo(16, 12).closePath().fill('#b3261e').stroke(traco(3))
  queixo.moveTo(-50, 12).quadraticCurveTo(-30, 24, 4, 20).lineTo(6, 12).closePath().fill('#4a0c14')
  for (const x of [-44, -30, -16]) queixo.moveTo(x - 4, 14).lineTo(x, 4).lineTo(x + 4, 15).closePath().fill('#fff3d6').stroke(traco(1.4))
  const presas = new Graphics()
  for (const [x, a] of [[-56, 15], [-40, 11], [-24, 10], [-8, 8]] as const) presas.moveTo(x - 5, 8).lineTo(x, 8 + a).lineTo(x + 5, 9).closePath().fill('#fff3d6').stroke(traco(1.6))
  cabeca.addChild(crina, queixo, h, presas)

  return montar([chao, corpo, cabeca], 1, 206, { x: -60, y: -138 }, {
    braco: queixo,
    quadro: (t) => {
      const pts = base.map((p, i) => ({ x: p.x + Math.sin(t * 2 + i * 0.32) * 4, y: p.y + (i > 8 ? Math.sin(t * 1.7 + i * 0.28) * 3.5 : 0), r: Math.min(25, 7 + i * 1.5) }))
      corpo.clear()
      for (let i = 10; i < 38; i += 3) {
        const p = pts[i]!
        chama(corpo, p.x + (i < 14 ? -6 : 6), p.y - p.r * 0.7, 30 + Math.sin(t * 9 + i) * 8, Math.sin(t * 6 + i) * 6 + 5, '#ff7a2e')
      }
      for (const p of pts) corpo.circle(p.x, p.y, p.r + 3.4)
      corpo.fill(TINTA)
      for (const p of pts) corpo.circle(p.x, p.y, p.r)
      corpo.fill('#c9301b')
      for (const p of pts) corpo.circle(p.x - 1, p.y - p.r * 0.16, p.r * 0.8)
      corpo.fill('#ff6d2c')
      for (const p of pts) corpo.circle(p.x - 1, p.y - p.r * 0.34, p.r * 0.46)
      corpo.fill('#ffb347')
      // A lenda diz que ele brilha com a luz dos olhos que comeu.
      for (let i = 6; i < 36; i += 4) {
        const p = pts[i]!
        const pisca = Math.sin(t * 1.3 + i * 2.1) > 0.96 ? 0.15 : 1
        corpo.ellipse(p.x, p.y, p.r * 0.32, p.r * 0.32 * pisca).fill('#fffbe0').stroke(traco(1.8)).circle(p.x - 1.5, p.y, p.r * 0.13 * pisca).fill(TINTA)
      }
      const fim = pts[39]!
      cabeca.position.set(fim.x - 6, fim.y)
      cabeca.rotation = Math.sin(t * 1.6) * 0.05
      crina.clear()
      for (const [x, y, k] of [[24, -22, 46], [34, -8, 40], [36, 8, 34], [6, -32, 30]] as const) chama(crina, x, y, k + Math.sin(t * 8 + x) * 9, 14 + Math.sin(t * 5 + y) * 7, '#ff8a2e')
      for (const [x, y, k] of [[24, -22, 27], [34, -6, 23]] as const) chama(crina, x, y, k + Math.sin(t * 9 + x) * 6, 9, '#ffe08a')
    },
  })
}

/** Inimigos olham para a esquerda. */
export function desenharInimigo(especie: EspecieInimigo): Figura {
  const g = new Graphics()
  switch (especie) {
    case 'boitata':
      return desenharBoitata()
    case 'rato': {
      sombra(g, 36)
      const cauda = new Graphics().moveTo(0, 0).bezierCurveTo(18, 6, 34, -4, 26, -26).stroke({ width: 8, color: TINTA, cap: 'round' }).moveTo(0, 0).bezierCurveTo(18, 6, 34, -4, 26, -26).stroke({ width: 4, color: '#d98f95', cap: 'round' })
      cauda.position.set(28, -10)
      const corpo = new Graphics()
      corpo.ellipse(-8, -3, 8, 4).ellipse(20, -3, 9, 4).fill('#d98f95').stroke(traco(2))
      corpo.moveTo(-14, -8).quadraticCurveTo(-14, -42, 12, -42).quadraticCurveTo(38, -40, 36, -10).quadraticCurveTo(10, 0, -14, -8).fill('#5a5268').stroke(traco())
      corpo.moveTo(-4, -34).quadraticCurveTo(14, -46, 30, -28).quadraticCurveTo(14, -36, -4, -34).fill('#7b7190')
      for (const [x, y] of [[2, -40], [12, -43], [22, -40]] as const) corpo.moveTo(x - 5, y + 3).lineTo(x + 3, y - 8).lineTo(x + 6, y + 3).closePath().fill('#5a5268').stroke(traco(1.8))
      const cab = new Graphics()
      cab.circle(8, -14, 10).fill('#5a5268').stroke(traco()).circle(8, -14, 5.5).fill('#d98f95')
      cab.moveTo(12, -8).quadraticCurveTo(0, -16, -30, 4).quadraticCurveTo(-34, 9, -28, 11).quadraticCurveTo(0, 18, 14, 10).closePath().fill('#5a5268').stroke(traco())
      cab.circle(-4, -8, 8).fill('#5a5268').stroke(traco(2)).circle(-4, -8, 4.5).fill('#d98f95')
      cab.circle(-31, 6, 3.8).fill('#ff9aa2').stroke(traco(1.6)).circle(-10, 1, 4).fill('#ffe14f').stroke(traco(1.6)).ellipse(-11, 1, 1.2, 3).fill(TINTA)
      cab.moveTo(-22, 11).lineTo(-21, 18).lineTo(-17, 11).closePath().fill('#ffffff').stroke(traco(1.2))
      cab.moveTo(-24, 5).lineTo(-38, 0).moveTo(-24, 8).lineTo(-38, 12).stroke({ width: 1.2, color: '#cfc6dd' })
      cab.position.set(-14, -22)
      return montar([g, cauda, corpo, cab], 1.15, 54, { x: -44, y: -18 }, {
        quadro: (t) => { cauda.rotation = Math.sin(t * 4) * 0.22; cab.rotation = Math.sin(t * 3.2) * 0.06; cab.y = -22 + Math.sin(t * 6) * 1.2 },
      })
    }
    case 'morcego': {
      sombra(g, 20)
      const voo = new Container()
      const asa = (s: number) => {
        const a = new Graphics({ position: { x: s * 8, y: -4 } })
        a.moveTo(0, 0).quadraticCurveTo(s * 20, -34, s * 50, -22).quadraticCurveTo(s * 42, -10, s * 45, 8).quadraticCurveTo(s * 33, -2, s * 28, 14).quadraticCurveTo(s * 18, 2, s * 8, 14).closePath().fill(s < 0 ? '#8a4fa0' : '#6d3b82').stroke(traco())
        a.moveTo(0, 0).lineTo(s * 45, 8).moveTo(0, 0).lineTo(s * 28, 14).stroke({ width: 2, color: '#4a2460' })
        return a
      }
      const [e, d] = [asa(-1), asa(1)]
      const c = new Graphics()
      c.moveTo(-12, -14).lineTo(-16, -34).lineTo(-3, -20).closePath().moveTo(12, -14).lineTo(16, -34).lineTo(3, -20).closePath().fill('#8a4fa0').stroke(traco(2.2))
      c.ellipse(0, -2, 17, 18).fill('#9c62b3').stroke(traco()).ellipse(0, 6, 10, 9).fill('#c79ad6')
      c.circle(-8, -7, 5.5).circle(5, -7, 5.5).fill('#ffe14f').stroke(traco(1.8)).ellipse(-9, -7, 1.6, 4).ellipse(4, -7, 1.6, 4).fill(TINTA)
      c.moveTo(-7, 2).lineTo(-5, 9).lineTo(-2, 2).closePath().moveTo(1, 2).lineTo(3, 9).lineTo(6, 2).closePath().fill('#ffffff').stroke(traco(1.2))
      voo.addChild(e, d, c)
      return montar([g, voo], 1.12, 102, { x: -10, y: -62 }, {
        quadro: (t) => { const f = Math.sin(t * 13); e.rotation = f * 0.42; d.rotation = -f * 0.42; voo.y = -62 - f * 4 + Math.sin(t * 2.2) * 5 },
      })
    }
    case 'vela': {
      sombra(g, 26)
      g.ellipse(0, -5, 28, 9).fill('#a97a35').stroke(traco()).ellipse(0, -8, 22, 6).fill('#e2b45c')
      g.moveTo(24, -8).quadraticCurveTo(40, -10, 34, -22).quadraticCurveTo(28, -24, 27, -14).stroke({ width: 7, color: TINTA, cap: 'round' }).moveTo(24, -8).quadraticCurveTo(40, -10, 34, -22).quadraticCurveTo(28, -24, 27, -14).stroke({ width: 3.6, color: '#e2b45c', cap: 'round' })
      g.moveTo(-15, -8).lineTo(-15, -52).quadraticCurveTo(-15, -60, 0, -60).quadraticCurveTo(15, -60, 15, -52).lineTo(15, -8).quadraticCurveTo(0, -3, -15, -8).fill('#f7ead0').stroke(traco())
      g.moveTo(5, -59).quadraticCurveTo(14, -58, 14, -52).lineTo(14, -9).quadraticCurveTo(9, -6, 4, -6).closePath().fill('#dcc59d')
      g.moveTo(-15, -52).quadraticCurveTo(-19, -36, -13, -30).quadraticCurveTo(-8, -38, -6, -48).quadraticCurveTo(0, -38, 4, -44).quadraticCurveTo(8, -26, 13, -34).quadraticCurveTo(17, -44, 15, -54).quadraticCurveTo(0, -64, -15, -52).fill('#fffaf0').stroke(traco(1.8))
      g.ellipse(-7, -27, 3.6, 5).ellipse(5, -27, 3.6, 5).fill(TINTA).circle(-6, -29, 1.3).circle(6, -29, 1.3).fill('#ffffff').ellipse(-1, -16, 4.5, 5.5).fill('#5a1414').stroke(traco(1.6))
      const fogo = new Graphics()
      return montar([g, fogo], 1.12, 100, { x: 0, y: -74 }, {
        quadro: (t) => {
          fogo.clear()
          const v = Math.sin(t * 7) * 4
          chama(fogo, 0, -59, 44 + Math.sin(t * 11) * 5, v, TINTA)
          chama(fogo, 0, -61, 38 + Math.sin(t * 11) * 5, v, '#ff7a2e')
          chama(fogo, 0, -61, 22 + Math.sin(t * 13) * 3, v * 0.5, '#ffe08a')
        },
      })
    }
    case 'caixote': {
      sombra(g, 46)
      g.roundRect(-38, -52, 76, 50, 4).fill('#8a5a35').stroke(traco(3)).rect(14, -50, 22, 46).fill('#6d4327')
      for (const y of [-36, -20]) g.moveTo(-36, y).lineTo(36, y).stroke({ width: 2.4, color: '#4b2c18' })
      for (const x of [-33, 27]) g.rect(x, -51, 7, 48).fill('#9aa7a3').stroke(traco(1.8)).circle(x + 3.500, -44, 1.6).circle(x + 3.500, -10, 1.6).fill(TINTA)
      const boca = new Graphics().moveTo(-37, -52).lineTo(37, -52).lineTo(34, -68).lineTo(-34, -66).closePath().fill('#2a0d18')
      boca.circle(-14, -58, 5.5).circle(8, -59, 5.5).fill('#b7ff5a').circle(-15.500, -58, 2.2).circle(6.500, -59, 2.2).fill(TINTA)
      const lingua = new Graphics().moveTo(-6, 0).quadraticCurveTo(-26, 0, -30, 22).quadraticCurveTo(-24, 32, -17, 23).quadraticCurveTo(-12, 10, 6, 6).closePath().fill('#ff6f8a').stroke(traco(2))
      lingua.position.set(-10, -52)
      const dentes = new Graphics()
      for (let i = 0; i < 6; i++) dentes.moveTo(-32 + i * 12, -52).lineTo(-27 + i * 12, -63).lineTo(-22 + i * 12, -52).closePath().fill('#fff3d6').stroke(traco(1.4))
      const tampa = new Graphics({ position: { x: 38, y: -62 } })
      for (let i = 0; i < 5; i++) tampa.moveTo(-70 + i * 13, -2).lineTo(-65 + i * 13, 9).lineTo(-60 + i * 13, -2).closePath().fill('#fff3d6').stroke(traco(1.4))
      tampa.roundRect(-80, -18, 84, 18, 4).fill('#a06a40').stroke(traco(3)).rect(-77, -15, 78, 5).fill('#bd8453').rect(-70, -18, 7, 18).rect(-13, -18, 7, 18).fill('#9aa7a3').stroke(traco(1.8))
      return montar([g, boca, lingua, dentes, tampa], 1.08, 100, { x: -30, y: -56 }, {
        quadro: (t) => { tampa.rotation = 0.14 + Math.abs(Math.sin(t * 2.3)) * 0.14; lingua.rotation = Math.sin(t * 3) * 0.12 },
      })
    }
    case 'zelador': {
      sombra(g, 48)
      const corpo = new Container()
      const manto = new Graphics()
      const c = new Graphics()
      c.moveTo(-22, -96).lineTo(28, -96).quadraticCurveTo(24, -78, 4, -74).quadraticCurveTo(-18, -78, -22, -96).fill('#3f6670').stroke(traco(2.2))
      c.moveTo(-22, -122).quadraticCurveTo(-22, -148, 4, -148).quadraticCurveTo(30, -148, 28, -120).quadraticCurveTo(28, -98, 4, -94).quadraticCurveTo(-20, -98, -22, -122).fill('#b5dcd8').stroke(traco(3))
      c.moveTo(8, -147).quadraticCurveTo(29, -146, 27, -120).quadraticCurveTo(26, -100, 8, -96).quadraticCurveTo(22, -120, 8, -147).fill('#8dbcba')
      c.ellipse(-10, -122, 7, 8).ellipse(9, -122, 6, 8).fill('#1c2f38').circle(-11, -121, 3.4).circle(8, -121, 3.4).fill('#ff5a4a')
      c.moveTo(-20, -133).lineTo(-4, -129).moveTo(16, -132).lineTo(4, -129).stroke({ width: 4, color: '#dfeeea', cap: 'round' })
      c.moveTo(-14, -108).quadraticCurveTo(-4, -116, 2, -109).quadraticCurveTo(10, -115, 16, -106).quadraticCurveTo(2, -99, -14, -108).fill('#eef6f1').stroke(traco(1.8))
      c.moveTo(-28, -140).quadraticCurveTo(4, -152, 34, -138).lineTo(33, -132).quadraticCurveTo(4, -145, -28, -133).closePath().fill('#20343f').stroke(traco(2.2)).roundRect(-17, -166, 42, 24, 6).fill('#2f4f5e').stroke(traco(2.6)).rect(-17, -150, 42, 5).fill('#e2b45c')
      const braco = new Container({ position: { x: -20, y: -78 } })
      const b = new Graphics().moveTo(0, 0).lineTo(-30, 18).stroke({ width: 22, color: TINTA, cap: 'round' }).moveTo(0, 0).lineTo(-30, 18).stroke({ width: 16, color: '#6d99a2', cap: 'round' }).circle(-36, 22, 8).fill('#b5dcd8').stroke(traco(2.2))
      const chaves = new Graphics({ position: { x: -38, y: 26 } }).circle(0, 13, 13).stroke({ width: 8, color: TINTA }).circle(0, 13, 13).stroke({ width: 4, color: '#ffd35c' })
      for (const r of [-0.45, 0, 0.45]) {
        const [x, y] = [Math.sin(r) * 24, 14 + Math.cos(r) * 13]
        chaves.moveTo(x, y).lineTo(x * 1.7, y + 26).stroke({ width: 7.5, color: TINTA, cap: 'round' }).moveTo(x, y).lineTo(x * 1.7, y + 26).stroke({ width: 4, color: '#ffd35c', cap: 'round' })
        chaves.moveTo(x * 1.7, y + 25).lineTo(x * 1.7 + 6, y + 24).moveTo(x * 1.6, y + 18).lineTo(x * 1.6 + 6, y + 17).stroke({ width: 3.4, color: '#ffd35c' })
      }
      braco.addChild(chaves, b)
      corpo.addChild(manto, c, braco)
      return montar([g, corpo], 1.04, 170, { x: -50, y: -60 }, {
        braco,
        quadro: (t) => {
          corpo.y = -7 + Math.sin(t * 1.8) * 5
          chaves.rotation = Math.sin(t * 2.6) * 0.2
          manto.clear().moveTo(-34, -4)
          for (let i = 0; i < 6; i++) manto.quadraticCurveTo(-28 + i * 12.5, 8 + Math.sin(t * 4 + i) * 5, -21 + i * 12.5, -6 + Math.sin(t * 4 + i * 1.4) * 4)
          manto.quadraticCurveTo(42, -66, 26, -94).lineTo(-20, -94).quadraticCurveTo(-38, -62, -34, -4).fill({ color: '#6d99a2', alpha: 0.96 }).stroke(traco(3))
          manto.moveTo(14, -92).lineTo(25, -92).quadraticCurveTo(38, -64, 39, -10).lineTo(24, -8).quadraticCurveTo(28, -54, 14, -92).fill('#4d7681')
          manto.moveTo(-14, -70).lineTo(-18, -14).moveTo(4, -66).lineTo(4, -12).stroke({ width: 2.4, color: '#4d7681', cap: 'round' })
        },
      })
    }
    default: {
      const cor = COR_MATERIA[especie.replace('eco-', '') as Materia]
      sombra(g, 40)
      const corpo = new Graphics()
      const roda = new Graphics().circle(0, 0, 56).stroke({ width: 3, color: cor, alpha: 0.8 }).circle(0, 0, 47).stroke({ width: 1.5, color: cor, alpha: 0.6 })
      for (let i = 0; i < 8; i++) { const r = (i * Math.PI) / 4; roda.moveTo(Math.cos(r) * 47, Math.sin(r) * 47).lineTo(Math.cos(r + 0.25) * 56, Math.sin(r + 0.25) * 56).stroke({ width: 3, color: cor }) }
      roda.position.set(0, -76)
      return montar([g, roda, corpo], 1.08, 146, { x: -24, y: -80 }, {
        quadro: (t) => {
          roda.rotation = t * 0.5
          const y = Math.sin(t * 2) * 4 - 4
          corpo.clear().moveTo(-30, y)
          for (let i = 0; i < 5; i++) corpo.quadraticCurveTo(-24 + i * 12, y + 8 + Math.sin(t * 5 + i) * 4, -18 + i * 12, y - 4)
          corpo.quadraticCurveTo(32, y - 60, 14, y - 86).quadraticCurveTo(28, y - 130, 0, y - 132).quadraticCurveTo(-28, y - 130, -14, y - 86).quadraticCurveTo(-32, y - 60, -30, y).fill({ color: '#1b2a3d', alpha: 0.92 }).stroke({ width: 3.5, color: cor, join: 'round' })
          corpo.ellipse(-8, y - 110, 4.5, 6).ellipse(7, y - 110, 4.5, 6).fill('#ffffff').circle(0, y - 58, 9).fill(cor).circle(-2, y - 60, 3.5).fill('#ffffff')
        },
      })
    }
  }
}

// ── Cenário ──────────────────────────────────────────────────────────────────

const ruido = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s) }
export const quantosArcos = (L: number) => Math.max(3, Math.round(L / 330))

/** Porão do casarão: paredes de pedra, arcos de tijolo com corredores ao fundo e piso em perspectiva. */
export function desenharCenario(L: number, A: number, chao: number) {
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
  const vao = L / arcos
  for (let i = 0; i < arcos; i++) {
    const cx = vao * (i + 0.5)
    const r = Math.min(vao * 0.34, 108)
    const topo = chao - r - 74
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
    // corredor que se afasta, com uma luz no fim
    for (const [e, cor] of [[-16, '#0c252b'], [-34, '#10313a'], [-52, '#163f49'], [-68, '#1f5560']] as const) if (r + e > 14) porta(e, chao - 4 - -e * 0.28, -e * 0.16).fill(cor)
    if (i % 2) for (let k = 0; k < 3; k++) g.rect(cx - 26 + k * 4, chao - 30 + k * 7, 52 - k * 8 + k * 14, 6).fill({ color: '#2f6b76', alpha: 0.7 })
  }

  // pilares com capitel
  for (let i = 1; i < arcos; i++) {
    const x = vao * i
    g.rect(x - 15, 0, 30, chao).fill('#2b5a62').rect(x + 4, 0, 11, chao).fill('#224b53').rect(x - 15, 0, 3, chao).fill('#3d7580')
    g.roundRect(x - 21, chao - 18, 42, 18, 3).fill('#356a73').stroke({ width: 2, color: '#0f2a30' }).roundRect(x - 20, 18, 40, 12, 3).fill('#356a73').stroke({ width: 2, color: '#0f2a30' })
  }

  // piso: lajes em perspectiva
  g.rect(0, chao, L, A - chao).fill('#213f43')
  const linhas = [0, 0.1, 0.24, 0.43, 0.68, 1].map((k) => chao + (A - chao) * k)
  const lado = (x: number, y: number) => L / 2 + (x - L / 2) * (1 + ((y - chao) / (A - chao)) * 0.9)
  const lajes = Math.ceil(L / 74)
  for (let r = 0; r < 5; r++)
    for (let c = -1; c <= lajes; c++) {
      const d = r % 2 ? 0.5 : 0
      const [xa, xb] = [((c + d) * L) / lajes, ((c + 1 + d) * L) / lajes]
      const [ya, yb] = [linhas[r]! + 1, linhas[r + 1]! - 1]
      g.poly([lado(xa, ya) + 1.5, ya, lado(xb, ya) - 1.5, ya, lado(xb, yb) - 2, yb, lado(xa, yb) + 2, yb]).fill(['#35595b', '#3b6263', '#305254', '#416a69'][Math.floor(ruido(c + 3, r) * 4)]!)
    }
  g.rect(0, chao - 3, L, 6).fill('#0f2a30')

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
  for (const i of [1, arcos - 1]) {
    const x = vao * i
    if (i === Math.floor(arcos / 2) && arcos > 3) continue
    g.moveTo(x - 13, 34).lineTo(x + 13, 34).lineTo(x + 13, 74).lineTo(x, 88).lineTo(x - 13, 74).closePath().fill('#2f63b8').stroke(traco(2))
    g.moveTo(x, 44).quadraticCurveTo(x + 10, 58, x + 5, 67).quadraticCurveTo(x, 73, x - 5, 67).quadraticCurveTo(x - 9, 60, x, 44).fill('#ffb347')
  }

  for (const [x, s] of [[0, 1], [L, -1]] as const) {
    for (const [dx, dy] of [[92, 0], [78, 44], [40, 78], [0, 92]] as const) g.moveTo(x, 0).lineTo(x + s * dx, dy)
    for (const k of [0.45, 0.8]) g.moveTo(x + s * 92 * k, 0).quadraticCurveTo(x + s * 74 * k, 18 * k, x + s * 78 * k, 44 * k).quadraticCurveTo(x + s * 50 * k, 50 * k, x + s * 40 * k, 78 * k).quadraticCurveTo(x + s * 18 * k, 74 * k, x, 92 * k)
    g.stroke({ width: 1.5, color: '#b7d3cf', alpha: 0.35 })
  }
  return g
}

export function desenharTocha() {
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
  return { tocha: c, quadro }
}
