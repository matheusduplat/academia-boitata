import type { Materia } from '@boitata/combate'
import { Container, Graphics } from 'pixi.js'
import { aparencia, corDaCapa, trajeDe } from '@/utility/enumsAndObject/visual'
import { grad, membro, montar, perna, pernadas, sombra, TINTA, traco, type Figura } from './tracos'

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
