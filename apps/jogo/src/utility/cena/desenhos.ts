import type { Elemento, EspecieInimigo, Materia } from '@boitata/combate'
import { Container, Graphics } from 'pixi.js'
import { aparencia, COR_ELEMENTO, COR_MATERIA, corDaCapa, trajeDe } from '@/utility/enumsAndObject/visual'
import { desenharMonstroDaLadeira } from './ladeira'
import { bezier, chama, grad, membro, montar, olho, perna, pernadas, ruido, sombra, TINTA, traco, type Figura } from './tracos'

export type { Figura }

// ── Alunos ───────────────────────────────────────────────────────────────────

function cabeloAtras(g: Graphics, cor: string, claro: string, estilo: number) {
  const c = grad(claro, cor)
  if (estilo === 1) {
    for (const [x, y, r] of [[-17, -78, 11], [-15, -92, 12], [-3, -101, 13], [12, -97, 11], [-13, -66, 9]] as const) g.circle(x, y, r + 1.4)
    g.fill(TINTA)
    for (const [x, y, r] of [[-17, -78, 10], [-15, -92, 11], [-3, -101, 12], [12, -97, 10], [-13, -66, 8]] as const) g.circle(x, y, r)
    g.fill(cor)
    return
  }
  if (estilo === 0) g.moveTo(-14, -92).quadraticCurveTo(-32, -72, -25, -46).quadraticCurveTo(-26, -36, -18, -34).quadraticCurveTo(-16, -40, -13, -38).quadraticCurveTo(-8, -34, -2, -44).lineTo(6, -92).closePath()
  else if (estilo === 2) g.moveTo(-18, -70).quadraticCurveTo(-25, -86, -19, -96).lineTo(-23, -101).quadraticCurveTo(-12, -106, 0, -104).lineTo(2, -74).quadraticCurveTo(-8, -62, -15, -60).closePath()
  else g.moveTo(-14, -88).quadraticCurveTo(-24, -80, -21, -70).quadraticCurveTo(-29, -64, -22, -56).quadraticCurveTo(-29, -49, -21, -42).quadraticCurveTo(-24, -34, -16, -28).quadraticCurveTo(-11, -36, -14, -42).quadraticCurveTo(-7, -49, -13, -56).quadraticCurveTo(-6, -64, -10, -72).lineTo(0, -88).closePath()
  g.fill(c).stroke(traco())
  if (estilo === 3) g.roundRect(-22, -40, 9, 5, 2).fill('#ffd76a').stroke(traco(1.6))
}

function cabeloFrente(g: Graphics, cor: string, claro: string, estilo: number) {
  if (estilo === 1) {
    for (const [x, y, r] of [[-9, -94, 9], [3, -97, 10], [14, -92, 8]] as const) g.circle(x, y, r)
    g.fill(cor)
    for (const [x, y] of [[-8, -98], [4, -102], [14, -96], [-16, -86]] as const) g.moveTo(x - 4, y).arc(x, y, 4, Math.PI, Math.PI * 1.7).stroke({ width: 2, color: claro, cap: 'round' })
    return
  }
  g.moveTo(-18, -72).quadraticCurveTo(-24, -103, 2, -103).quadraticCurveTo(24, -102, 21, -82)
  if (estilo === 0) g.quadraticCurveTo(17, -84, 14, -91).quadraticCurveTo(8, -82, -4, -82).quadraticCurveTo(-11, -80, -12, -66).closePath()
  else if (estilo === 2) g.lineTo(15, -88).lineTo(12, -81).lineTo(5, -89).lineTo(0, -81).lineTo(-6, -88).lineTo(-9, -78).lineTo(-13, -68).closePath()
  else g.quadraticCurveTo(10, -92, 2, -92).quadraticCurveTo(-8, -88, -12, -68).closePath()
  g.fill(grad(claro, cor)).stroke(traco(2.2))
  g.moveTo(-9, -97).quadraticCurveTo(1, -101, 11, -96).stroke({ width: 2.6, color: '#ffffff', alpha: 0.22, cap: 'round' })
}

/** O que cada herói leva na cabeça e no rosto. */
function enfeiteDoHeroi(f: Graphics, heroi: string) {
  if (heroi === 'quiteria') {
    // lenço de bolinhas, óculos e um raminho
    f.moveTo(-20, -80).quadraticCurveTo(-24, -110, 3, -111).quadraticCurveTo(27, -109, 24, -86).quadraticCurveTo(4, -95, -20, -80).fill(grad('#ff6d5a', '#b3261e')).stroke(traco(2.4))
    f.moveTo(-18, -84).quadraticCurveTo(-34, -86, -35, -72).quadraticCurveTo(-26, -74, -17, -76).closePath().fill('#c93a30').stroke(traco(2))
    for (const [x, y] of [[-10, -98], [2, -104], [14, -100], [-2, -95], [10, -92], [19, -92]] as const) f.circle(x, y, 2.2).fill('#fff6df')
    f.circle(5.5, -78, 7.5).circle(18, -78, 6).stroke({ width: 2.4, color: '#e2b45c' }).moveTo(-2, -78).lineTo(-13, -80).stroke({ width: 2, color: '#e2b45c' })
  } else if (heroi === 'zuri') {
    // tiara de conchas e onda
    f.moveTo(-18, -88).quadraticCurveTo(2, -97, 23, -88).lineTo(23, -83).quadraticCurveTo(2, -91, -18, -82).closePath().fill(grad('#ffffff', '#8fd8e0')).stroke(traco(1.8))
    for (const [x, y, k] of [[-10, -93, 0.8], [2, -98, 1.2], [14, -94, 0.9]] as const) f.moveTo(x - 7 * k, y + 5 * k).quadraticCurveTo(x - 9 * k, y - 8 * k, x, y - 10 * k).quadraticCurveTo(x + 9 * k, y - 8 * k, x + 7 * k, y + 5 * k).closePath().fill(grad('#ffe9dc', '#ff9f8a')).stroke(traco(1.6)).moveTo(x, y + 4 * k).lineTo(x, y - 7 * k).moveTo(x - 2 * k, y + 4 * k).lineTo(x - 5 * k, y - 4 * k).moveTo(x + 2 * k, y + 4 * k).lineTo(x + 5 * k, y - 4 * k).stroke({ width: 1.1, color: '#c96a5a' })
    f.moveTo(9, -67).lineTo(15, -66).moveTo(10, -64.5).lineTo(15, -64).stroke({ width: 1.6, color: '#7fe6dc', cap: 'round' })
  } else if (heroi === 'tico') {
    // chapéu de palha e passarinho
    f.moveTo(-15, -92).quadraticCurveTo(-14, -112, 4, -112).quadraticCurveTo(22, -111, 21, -92).closePath().fill(grad('#ffe7a0', '#d9a43f')).stroke(traco(2.2)).moveTo(-15, -95).quadraticCurveTo(3, -101, 21, -95).stroke({ width: 5, color: '#c93a30' })
    f.moveTo(-33, -88).quadraticCurveTo(2, -104, 38, -88).quadraticCurveTo(2, -82, -33, -88).fill(grad('#ffe7a0', '#c98f2e')).stroke(traco(2.2))
    f.moveTo(-14, -111).quadraticCurveTo(-18, -124, -6, -126).quadraticCurveTo(4, -126, 3, -115).quadraticCurveTo(-4, -108, -14, -111).fill(grad('#8fd8ff', '#2f7be0')).stroke(traco(1.8)).moveTo(3, -120).lineTo(9, -118).lineTo(3, -116).closePath().fill('#ffb347').stroke(traco(1.2)).circle(-1, -121, 1.5).fill(TINTA).moveTo(-14, -112).lineTo(-24, -117).lineTo(-17, -109).closePath().fill('#2f7be0').stroke(traco(1.6))
  } else if (heroi === 'icaro') {
    // cartola com chama e gola alta
    f.moveTo(-14, -94).lineTo(-12, -119).quadraticCurveTo(4, -124, 20, -119).lineTo(20, -94).closePath().fill(grad('#5a5480', '#1f1c33')).stroke(traco(2.2)).moveTo(-13.500, -98).quadraticCurveTo(3, -103, 20, -98).stroke({ width: 5.5, color: '#ffb347' })
    f.moveTo(-23, -91).quadraticCurveTo(3, -103, 30, -91).quadraticCurveTo(3, -86, -23, -91).fill('#2b2745').stroke(traco(2.2))
    f.moveTo(4, -140).quadraticCurveTo(14, -126, 9, -118).quadraticCurveTo(3, -114, -2, -119).quadraticCurveTo(-6, -127, 4, -140).fill(grad('#ffe08a', '#ff6a24')).stroke(traco(1.8))
  } else {
    // plumas de bloco e meia máscara
    for (const [x, h, c] of [[-20, 30, '#ffe08a'], [-10, 40, '#7fe6dc'], [2, 46, '#ff6fb5'], [14, 40, '#ffe08a'], [24, 30, '#7fe6dc']] as const) f.moveTo(x * 0.5, -94).quadraticCurveTo(x * 1.5 - 9, -98 - h * 0.5, x * 1.5, -96 - h).quadraticCurveTo(x * 1.5 + 9, -98 - h * 0.5, x * 0.5 + 4, -94).closePath().fill(c).stroke(traco(1.8))
    f.moveTo(-18, -90).quadraticCurveTo(2, -99, 23, -90).lineTo(23, -84).quadraticCurveTo(2, -92, -18, -84).closePath().fill(grad('#fff0b0', '#e2a02e')).stroke(traco(1.8)).circle(2, -92, 3.6).fill('#e0453a').stroke(traco(1.4))
    f.moveTo(11, -86).quadraticCurveTo(20, -90, 27, -88).quadraticCurveTo(26, -72, 17, -71).quadraticCurveTo(11, -74, 11, -86).fill(grad('#fff6d8', '#e2b04a')).ellipse(17, -78, 4.2, 6).cut().ellipse(17, -78, 4.2, 6).stroke(traco(1.4))
  }
}

/** A base fica em y = 0 e a figura olha para a direita. */
export function desenharAluno(materia: Materia, id: string, nome: string, mestre: boolean): Figura {
  const { pele, cabelo, mecha, penteado } = aparencia(id, nome)
  const cor = corDaCapa(id, materia)
  const heroi = id.startsWith('heroi-') ? id.slice(6) : null
  const [claro, escuro, calca] = trajeDe(id, materia)
  const metal = mestre ? '#ffd76a' : '#d9e3e6'

  const pernaT = perna(-6, -27, 27, 9, calca, '#3b2418', 1)
  const pernaF = perna(7, -27, 27, 9, calca, '#5a3826', 1)
  pernaT.tint = 0xb9b9c8

  const capa = new Graphics({ position: { x: -4, y: -60 } })
  capa.moveTo(-3, 0).quadraticCurveTo(-24, 20, -27, 50).lineTo(-20, 47).lineTo(-15, 53).lineTo(-9, 47).lineTo(-3, 50).lineTo(8, 2).closePath().fill(grad(cor, escuro)).stroke(traco())
  capa.moveTo(-7, 10).quadraticCurveTo(-18, 26, -19, 44).moveTo(-1, 12).quadraticCurveTo(-9, 28, -9, 42).stroke({ width: 2, color: TINTA, alpha: 0.35, cap: 'round' })

  const tronco = new Container()
  const t = new Graphics()
  // casaco com abas
  t.moveTo(-12, -60).quadraticCurveTo(-18, -38, -20, -19).lineTo(-11, -14).lineTo(-3, -19).lineTo(4, -14).lineTo(12, -19).lineTo(21, -15).quadraticCurveTo(20, -40, 13, -60).closePath().fill(grad(claro, escuro)).stroke(traco())
  t.moveTo(8, -58).lineTo(13, -58).quadraticCurveTo(19, -40, 20, -17).lineTo(13, -20).quadraticCurveTo(14, -42, 8, -58).fill({ color: '#ffffff', alpha: 0.16 })
  t.moveTo(-19, -20).lineTo(-11, -15).lineTo(-3, -20).lineTo(4, -15).lineTo(12, -20).lineTo(20, -16).stroke({ width: 3, color: mestre ? '#ffd76a' : cor, join: 'round' })
  t.moveTo(4, -54).lineTo(4, -20).stroke({ width: 2, color: TINTA, alpha: 0.5 })
  if (materia === 'runas') {
    t.moveTo(-9, -57).lineTo(13, -57).quadraticCurveTo(16, -46, 12, -36).lineTo(2, -32).lineTo(-9, -36).closePath().fill(grad('#f1f6f8', '#8d9fb0')).stroke(traco(2))
    t.moveTo(2, -53).lineTo(2, -39).moveTo(-3, -48).lineTo(2, -53).lineTo(7, -48).stroke({ width: 2.4, color: '#2f7be0', cap: 'round', join: 'round' })
  } else if (materia === 'elementos') {
    t.moveTo(-10, -60).lineTo(3, -40).lineTo(13, -60).closePath().fill('#ffe2ba').stroke(traco(1.8))
    for (const y of [-34, -27]) t.circle(8, y, 1.9).fill('#ffd76a')
    t.moveTo(-14, -46).quadraticCurveTo(-9, -40, -12, -32).quadraticCurveTo(-17, -36, -14, -46).fill('#ffb347')
  } else if (materia === 'invocacao') {
    // faixa cruzada e colar de contas
    t.moveTo(-10, -60).lineTo(2, -60).lineTo(19, -34).lineTo(17, -26).closePath().fill(grad('#fff0cf', '#d9b27a')).stroke(traco(1.8))
    for (const [x, y, c] of [[-7, -54, '#e0453a'], [-2, -49, '#2f7be0'], [4, -47, '#ffd76a'], [10, -50, '#4fae3a'], [13, -55, '#e0453a']] as const) t.circle(x, y, 3).fill(c).stroke(traco(1.3))
  } else if (materia === 'ilusao') {
    // losangos de arlequim e gola de pontas
    for (const [x, y] of [[-6, -44], [6, -44], [0, -31], [12, -31], [-10, -29]] as const) t.moveTo(x, y - 8).lineTo(x + 5, y).lineTo(x, y + 8).lineTo(x - 5, y).closePath().fill({ color: '#ffe08a', alpha: 0.75 })
    t.moveTo(-14, -61).lineTo(-15, -49).lineTo(-6, -55).lineTo(1, -45).lineTo(8, -55).lineTo(16, -48).lineTo(15, -61).closePath().fill(grad('#ffffff', '#cdb4f0')).stroke(traco(1.8))
  } else {
    t.moveTo(-8, -55).lineTo(12, -55).lineTo(15, -20).quadraticCurveTo(3, -15, -11, -20).closePath().fill(grad('#c99561', '#7d5232')).stroke(traco(2))
    t.roundRect(-3, -48, 11, 8, 2).fill('#a37143').stroke(traco(1.4))
    for (const [x, c] of [[-7, '#ff7ab0'], [2, '#7ad7ff'], [11, '#c6f36a']] as const) t.roundRect(x - 2.6, -36, 5.6, 9, 2).fill(c).stroke(traco(1.5)).rect(x - 1.4, -39, 3.2, 3).fill('#e8d9b8')
  }
  t.moveTo(-17, -33).quadraticCurveTo(2, -28, 18, -33).stroke({ width: 7.5, color: TINTA }).moveTo(-17, -33).quadraticCurveTo(2, -28, 18, -33).stroke({ width: 4, color: '#6b432b' })
  t.roundRect(-1, -35, 9, 8, 2).fill('#ffd76a').stroke(traco(1.6))
  tronco.addChild(t)

  const cabeca = new Container({ pivot: { x: 1, y: -60 }, position: { x: 1, y: -60 } })
  const atras = new Graphics()
  cabeloAtras(atras, cabelo, mecha, penteado)
  const r = new Graphics()
  r.roundRect(-4, -66, 11, 10, 3).fill(pele).stroke(traco(2)).circle(-15, -77, 5).fill(pele).stroke(traco(2.2)).circle(-15, -77, 2).fill({ color: '#000000', alpha: 0.2 })
  r.moveTo(-17, -82).quadraticCurveTo(-16, -101, 3, -101).quadraticCurveTo(22, -100, 22, -80).quadraticCurveTo(22, -67, 12, -61).quadraticCurveTo(5, -58, -3, -61).quadraticCurveTo(-16, -67, -17, -82).fill(pele).stroke(traco())
  r.moveTo(-15, -76).quadraticCurveTo(-12, -63, 2, -60.5).quadraticCurveTo(-6, -68, -8, -84).closePath().fill({ color: '#000000', alpha: 0.14 })
  r.circle(1, -68.5, 3.2).circle(18, -69, 2.6).fill({ color: '#ff6a5a', alpha: 0.32 })
  r.moveTo(13.5, -73).quadraticCurveTo(16, -72, 14, -70.5).stroke({ width: 1.6, color: '#000000', alpha: 0.4, cap: 'round' })
  r.moveTo(7, -66).quadraticCurveTo(11, -63, 15, -67).stroke({ width: 2, color: '#4a1f16', cap: 'round' })
  r.moveTo(1, -87.500).quadraticCurveTo(5, -91, 10, -88.500).moveTo(14.500, -88.500).quadraticCurveTo(17.500, -90.500, 20, -88).stroke({ width: 2.6, color: cabelo, cap: 'round' })
  const olhos = new Container({ pivot: { x: 0, y: -78 }, position: { x: 0, y: -78 } })
  const o = new Graphics()
  const iris = { runas: '#3f8ff0', elementos: '#e0582c', alquimia: '#4fae3a', invocacao: '#c98a1e', ilusao: '#8a4fd0' }[materia]
  for (const [x, w] of [[5.500, 4.600], [17, 3.600]] as const) {
    o.ellipse(x, -78, w, 6).fill('#ffffff').ellipse(x + 0.8, -77.500, w * 0.72, 5).fill(iris).ellipse(x + 1, -77, w * 0.42, 3.400).fill(TINTA).circle(x + 2, -80, 1.500).fill('#ffffff')
    o.moveTo(x - w - 0.5, -81).quadraticCurveTo(x, -86.500, x + w + 0.5, -81).stroke({ width: 2.6, color: TINTA, cap: 'round' })
  }
  olhos.addChild(o)
  const f = new Graphics()
  if (heroi || materia !== 'alquimia') cabeloFrente(f, cabelo, mecha, penteado)
  if (heroi) enfeiteDoHeroi(f, heroi)
  else if (materia === 'invocacao') {
    // faixa com um dente de criatura
    f.moveTo(-18, -90).quadraticCurveTo(2, -98, 23, -90).lineTo(23, -85).quadraticCurveTo(2, -92, -18, -84).closePath().fill(grad('#e8574a', '#9c2a22')).stroke(traco(1.8))
    f.moveTo(5, -92).lineTo(15, -92).lineTo(10, -78).closePath().fill('#fff6df').stroke(traco(1.8))
    f.circle(-15, -68, 4).stroke({ width: 5, color: TINTA }).circle(-15, -68, 4).stroke({ width: 2.4, color: '#ffd76a' })
  } else if (materia === 'ilusao') {
    // meia máscara de carnaval, com os olhos à mostra
    f.moveTo(-9, -88).quadraticCurveTo(4, -95, 24, -88).quadraticCurveTo(26, -76, 18, -70).quadraticCurveTo(12, -73, 10, -73).quadraticCurveTo(2, -67, -6, -73).quadraticCurveTo(-11, -80, -9, -88).closePath().fill(grad('#fff6d8', '#e2b04a')).ellipse(17, -78, 4.4, 6.4).cut().ellipse(5.5, -78, 5.4, 6.4).cut()
    f.ellipse(17, -78, 4.4, 6.4).ellipse(5.5, -78, 5.4, 6.4).stroke(traco(1.6)).moveTo(-9, -88).quadraticCurveTo(4, -95, 24, -88).quadraticCurveTo(26, -76, 18, -70).quadraticCurveTo(12, -73, 10, -73).quadraticCurveTo(2, -67, -6, -73).quadraticCurveTo(-11, -80, -9, -88).closePath().stroke(traco(1.8))
    f.moveTo(8, -90).lineTo(11, -101).lineTo(14, -90).closePath().fill('#d59bff').stroke(traco(1.5)).circle(-7, -89, 1.8).circle(22, -88, 1.8).fill('#e0453a')
  }
  if (heroi) { /* o enfeite do herói já foi desenhado */ }
  else if (materia === 'runas') {
    f.moveTo(-18, -90).quadraticCurveTo(2, -99, 23, -90).lineTo(23, -84).quadraticCurveTo(2, -93, -18, -83).closePath().fill(grad('#ffffff', '#93a7b8')).stroke(traco(2))
    f.moveTo(11, -101).lineTo(16, -92).lineTo(11, -83).lineTo(6, -92).closePath().fill(grad('#9fd2ff', '#2f7be0')).stroke(traco(1.8))
  } else if (materia === 'elementos') {
    f.moveTo(-15, -92).lineTo(-7, -99).lineTo(-6, -90).closePath().fill('#ffb347').stroke(traco(1.6)).circle(-9, -93, 2.2).fill('#ff5a2c')
  } else if (materia === 'alquimia') {
    f.moveTo(-17, -90).quadraticCurveTo(-18, -114, -31, -122).quadraticCurveTo(-24, -128, -14, -124).quadraticCurveTo(16, -122, 21, -92).closePath().fill(grad('#46a07c', '#1d5a49')).stroke(traco())
    f.moveTo(-14, -110).lineTo(-8, -114).lineTo(-5, -107).lineTo(-11, -103).closePath().fill('#c99561').stroke(traco(1.4)).moveTo(-12, -112).lineTo(-7, -105).stroke({ width: 1.3, color: TINTA })
    f.moveTo(-17, -95).quadraticCurveTo(3, -102, 21, -95).lineTo(22, -89).quadraticCurveTo(3, -96, -18, -88).closePath().fill('#6b432b').stroke(traco(1.8))
    f.moveTo(-30, -86).quadraticCurveTo(0, -102, 34, -87).quadraticCurveTo(2, -80, -30, -86).fill(grad('#3f9674', '#1d5a49')).stroke(traco())
    for (const x of [-2, 13]) f.circle(x, -97, 7).fill('#c99561').stroke(traco(2)).circle(x, -97, 4.300).fill(grad('#e9fbff', '#6fc3dd')).circle(x - 1.500, -98.500, 1.300).fill('#ffffff')
  }
  if (mestre) {
    const y = heroi ? -109 : materia === 'alquimia' ? -121 : -101
    f.moveTo(-9, y).lineTo(-11, y - 13).lineTo(-3, y - 7).lineTo(3, y - 17).lineTo(9, y - 7).lineTo(17, y - 13).lineTo(15, y).quadraticCurveTo(3, y - 4, -9, y).fill(grad('#fff0b0', '#f0a92e')).stroke(traco(2)).circle(3, y - 5, 2).fill('#e0453a')
  }
  cabeca.addChild(atras, r, olhos, f)

  // Braço de trás e braço da frente giram pelos ombros.
  const bracoT = new Container({ position: { x: -8, y: -53 } })
  const bt = new Graphics()
  const braco = new Container({ position: { x: materia === 'runas' ? -11 : 9, y: -52 } })
  const b = new Graphics()
  const cabo = (g: Graphics, x: number, y0: number, y1: number) => membro(g, [x, y0, x, y1], 4.5, '#8a5a38')
  let ponta: { x: number; y: number }
  if (materia === 'runas') {
    membro(bt, [0, 0, 16, 14], 9, claro)
    bt.moveTo(12, -8).lineTo(40, -8).quadraticCurveTo(43, 26, 26, 38).quadraticCurveTo(9, 26, 12, -8).fill(grad('#f4f8fa', '#8b9cac')).stroke(traco(3))
    bt.moveTo(16, -4).lineTo(36, -4).quadraticCurveTo(38, 22, 26, 32).quadraticCurveTo(14, 22, 16, -4).fill(grad('#5ea8f5', '#1d4fa0'))
    bt.moveTo(26, 1).lineTo(26, 25).moveTo(19, 9).lineTo(26, 1).lineTo(33, 9).moveTo(20, 17).lineTo(32, 17).stroke({ width: 3, color: '#e3f3ff', cap: 'round', join: 'round' })
    for (const [x, y] of [[15, -5], [37, -5], [26, 34]] as const) bt.circle(x, y, 1.8).fill(metal)
    b.rotation = -0.62
    membro(b, [0, 0, -2, 17], 9, claro)
    cabo(b, -2, 30, -40)
    b.roundRect(-20, -62, 36, 24, 5).fill(grad('#eef4f8', '#76889a')).stroke(traco()).rect(-19, -52, 34, 4).fill(metal)
    b.moveTo(-7, -58).lineTo(3, -42).moveTo(3, -58).lineTo(-7, -42).stroke({ width: 2, color: '#2f7be0', cap: 'round' })
    b.circle(-2, 18, 5.4).fill('#6b432b').stroke(traco(2)).ellipse(0, -1, 10, 8).fill(grad('#ffffff', '#8b9cac')).stroke(traco(2.2))
    ponta = { x: 22, y: -42 }
  } else {
    membro(bt, [0, 0, 8, 15], 8, escuro)
    bt.circle(9, 17, 4.6).fill(pele).stroke(traco(2))
    membro(b, [0, 0, 5, 12, 15, 13], 8.5, claro)
    cabo(b, 17, 46, -34)
    if (materia === 'elementos') {
      b.moveTo(9, -34).quadraticCurveTo(0, -48, 9, -58).moveTo(25, -34).quadraticCurveTo(34, -48, 25, -58).stroke({ width: 8, color: TINTA, cap: 'round' }).moveTo(9, -34).quadraticCurveTo(0, -48, 9, -58).moveTo(25, -34).quadraticCurveTo(34, -48, 25, -58).stroke({ width: 4.4, color: '#ffd76a', cap: 'round' })
      b.moveTo(17, -66).lineTo(26, -50).lineTo(17, -34).lineTo(8, -50).closePath().fill(grad('#ffe08a', '#ff4d2c')).stroke(traco(2.2)).moveTo(17, -66).lineTo(17, -34).lineTo(8, -50).closePath().fill({ color: '#ffffff', alpha: 0.28 })
      ponta = { x: 26, y: -102 }
    } else if (materia === 'invocacao') {
      // cajado com sino e fitas coloridas
      b.moveTo(17, -34).quadraticCurveTo(17, -62, 32, -60).stroke({ width: 9, color: TINTA, cap: 'round' }).moveTo(17, -34).quadraticCurveTo(17, -62, 32, -60).stroke({ width: 4.5, color: '#8a5a38', cap: 'round' })
      for (const [x, y, c] of [[-4, 4, '#e0453a'], [0, 14, '#2f7be0'], [4, 9, '#ffd76a'], [-8, 16, '#4fae3a']] as const) b.moveTo(18, -34).quadraticCurveTo(26 + x, -26, 27 + x, -20 + y).stroke({ width: 3.2, color: c, cap: 'round' })
      b.moveTo(24, -42).quadraticCurveTo(26, -58, 32, -58).quadraticCurveTo(38, -58, 40, -42).lineTo(43, -38).lineTo(21, -38).closePath().fill(grad('#fff0b0', '#d9932a')).stroke(traco(2.2)).circle(32, -36, 3.4).fill('#a8641c').stroke(traco(1.6))
      ponta = { x: 41, y: -98 }
    } else if (materia === 'ilusao') {
      // espelho de mão com moldura de lua
      b.circle(17, -50, 17).fill(grad('#fff0b0', '#d9932a')).stroke(traco(2.4)).circle(17, -50, 12).fill(grad('#f4eaff', '#7a55c8')).stroke(traco(1.8))
      b.moveTo(10, -46).lineTo(20, -58).moveTo(15, -43).lineTo(24, -54).stroke({ width: 2.6, color: '#ffffff', alpha: 0.85, cap: 'round' }).circle(17, -69, 3.4).fill('#e0453a').stroke(traco(1.5))
      ponta = { x: 26, y: -102 }
    } else {
      b.moveTo(7, -30).quadraticCurveTo(17, -24, 27, -30).stroke({ width: 7, color: TINTA, cap: 'round' }).moveTo(7, -30).quadraticCurveTo(17, -24, 27, -30).stroke({ width: 3.6, color: '#d9a94c', cap: 'round' })
      b.roundRect(12, -64, 10, 12, 2).fill('#dff3ea').stroke(traco(2)).roundRect(11, -69, 12, 6, 2).fill('#a37143').stroke(traco(1.8)).circle(17, -44, 13).fill('#dff3ea').stroke(traco(2.4))
      b.moveTo(5.500, -45).quadraticCurveTo(12, -49, 17, -45).quadraticCurveTo(23, -41, 28.500, -45).arc(17, -44, 11.500, 0, Math.PI).closePath().fill(grad('#d8ff7a', '#4fae3a')).circle(13, -39, 2).circle(20, -37, 1.500).fill('#f2ffd0').circle(12, -51, 3).fill('#ffffff')
      ponta = { x: 26, y: -96 }
    }
    b.circle(17, 13, 5.2).fill(pele).stroke(traco(2))
  }
  bracoT.addChild(bt)
  braco.addChild(b)
  const fase = id.length + nome.charCodeAt(0)
  let andando = 0
  const partes = materia === 'runas' ? [sombra(27), capa, pernaT, pernaF, braco, tronco, cabeca, bracoT] : [sombra(27), capa, bracoT, pernaT, pernaF, tronco, cabeca, braco]
  return montar(partes, heroi ? 1.16 : 1.1, heroi ? (mestre ? 132 : 124) : mestre ? 118 : materia === 'alquimia' ? 122 : 106, 30, ponta, {
    braco,
    passo: pernadas(pernaT, pernaF, (k, forca) => {
      andando = forca
      const sobe = -Math.abs(Math.cos(k)) * 3 * forca
      tronco.y = sobe
      bracoT.y = -53 + sobe
      braco.y = -52 + sobe
      bracoT.rotation = Math.sin(k) * 0.25 * forca
      tronco.rotation = 0.07 * forca
    }),
    quadro: (tempo) => {
      const s = Math.sin(tempo * 2.4 + fase)
      capa.skew.x = Math.sin(tempo * (1.8 + andando * 7) + fase) * (0.05 + andando * 0.06) + andando * 0.42
      cabeca.y = -60 + s * 0.8 + tronco.y
      cabeca.x = 1 + andando * 3
      cabeca.rotation = Math.sin(tempo * 1.4 + fase) * 0.03
      olhos.scale.y = (tempo + fase * 0.7) % 3.7 < 0.12 ? 0.12 : 1
    },
  })
}

// ── Inimigos ─────────────────────────────────────────────────────────────────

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

function desenharEco(materia: Materia): Figura {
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

/** Inimigos olham para a esquerda. */
export function desenharInimigo(especie: EspecieInimigo): Figura {
  switch (especie) {
    case 'rato': return desenharRato()
    case 'morcego': return desenharMorcego()
    case 'vela': return desenharVela()
    case 'caixote': return desenharCaixote()
    case 'zelador': return desenharZelador()
    case 'boitata': return desenharBoitata()
    case 'gato': case 'lampiao': case 'cao': case 'pedra': case 'bonde': case 'mula': return desenharMonstroDaLadeira(especie)
    default: return desenharEco(especie.replace('eco-', '') as Materia)
  }
}

// ── Cenário ──────────────────────────────────────────────────────────────────

export const quantosArcos = (L: number) => Math.max(3, Math.round(L / 330))

const medidasDoArco = (L: number, chao: number) => {
  const vao = L / quantosArcos(L)
  const r = Math.min(vao * 0.34, 108)
  return { vao, r, topo: chao - r - 74 }
}

/** Trecho de parede do porão com a largura do palco; repetido lado a lado, emenda no pilar. */
export function desenharParede(L: number, chao: number) {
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
export function criarCorredor(L: number, chao: number, comEscada: boolean) {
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

/** Quanto o chão corre a mais que a parede em cada altura: quanto mais perto, mais rápido. */
export const ritmoDoChao = (y: number, A: number, chao: number) => 1 + ((y - chao) / (A - chao)) * 0.9

const PISOS = [
  { fundo: '#213f43', tons: ['#35595b', '#3b6263', '#305254', '#416a69'], laje: 74 },
  { fundo: '#1c1c33', tons: ['#4a4866', '#54516f', '#413f5c', '#5d5878'], laje: 46 },
] as const
/** Lajes em perspectiva, já deslocadas por `avanco`. */
export function desenharPiso(g: Graphics, L: number, A: number, chao: number, avanco: number, lugar = 0) {
  const { fundo, tons, laje } = PISOS[lugar] ?? PISOS[0]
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
