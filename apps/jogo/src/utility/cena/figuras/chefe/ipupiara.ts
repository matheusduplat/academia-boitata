import { Container } from 'pixi.js'
import { OURO } from '../aluno/cores'
import { bola, chapa, forma, risco, type Forma, type Rampa } from '../aluno/pincel'
import { montar, sombra, type Figura } from '../tracos'
import { liso } from './formas'
import { folhaDe, juntar, Malha, Membro, momento, Soltas, suave } from './montagem'

const COURO: Rampa = ['#08202e', '#0f3d4c', '#1a6470', '#2f9490', '#7fd6b8']
const ESCURO: Rampa = ['#08202e', '#0c2f3e', '#134a5a', '#1f6f76', '#3fa79c']
const BARRIGA: Rampa = ['#20505a', '#5f9a86', '#a6c79a', '#dcebbd', '#fbffe6']
const NADADEIRA: Rampa = ['#4a1030', '#8f2440', '#c4453c', '#f47a5c', '#ffc09a']
const SARGACO: Rampa = ['#0c1c1c', '#1c3a26', '#38602c', '#6a8f36', '#b5cc5c']
const DENTE: Rampa = ['#4a3440', '#a68a6c', '#dcc89c', '#fff3d3', '#ffffff']
const AGUA: Rampa = ['#0f4a78', '#1c6fa6', '#3aa2d0', '#6fd0ea', '#d8f8ff']
const ESPUMA: Rampa = ['#3a86ae', '#7cc4dc', '#b8e6f0', '#eefcff', '#ffffff']
const PESCOCO = [-4, -72] as const

function pecas() {
  const garra = (x: number, y: number, c: number, giro: number) => {
    const [a, b] = [Math.cos(giro), Math.sin(giro)]
    const p = (u: number, v: number) => `${(x + a * u - b * v).toFixed(2)} ${(y + b * u + a * v).toFixed(2)}`
    return forma(`M${p(-2, 0)}C${p(-2, c * 0.5)} ${p(-1.5, c * 0.8)} ${p(-2.5, c)}C${p(1, c * 0.8)} ${p(2.4, c * 0.5)} ${p(2.2, 0)}Z`, DENTE, 2.2)
  }
  const corpo: Forma[] = [
    // tronco curvado, de quem saiu da água para agarrar
    forma(liso([-20, -66], [-8, -80], [12, -86], [31, -78], [42, -60], [45, -40], [44, -20], [36, -4], [12, 0], [-12, -2], [-21, -14], [-22, -34], [-25, -50]), COURO, 10),
    forma(liso([-21, -62], [-10, -64], [0, -52], [4, -34], [2, -14], [-6, -3], [-14, -4], [-20, -15], [-20.5, -34], [-23.5, -50]), BARRIGA, 6, true),
    ...[-54, -44, -34, -24, -14].map((y, i) => risco(`M${-23 + i * 0.7} ${y}C-14 ${y + 5} -5 ${y + 5} ${1 + (i === 0 ? -3 : i * 0.6)} ${y - 1}`, BARRIGA[1], 1.1)),
    risco('M-20 -62C-10 -64 0 -52 4 -34C5 -24 3 -14 -4 -3', COURO[1], 1),
    // pelo molhado e escamas nas costas
    ...([[14, -66], [25, -66], [19, -56], [30, -55], [13, -46], [24, -45], [35, -44], [18, -35], [29, -34], [38, -32], [13, -24], [24, -23], [34, -21]] as const).map(([x, y]) => risco(`M${x - 3} ${y - 1}C${x - 1.4} ${y + 2.6} ${x + 1.4} ${y + 2.6} ${x + 3} ${y - 1}`, COURO[2], 1.2)),
    risco('M8 -83C22 -83 33 -73 39 -58', COURO[4], 1.6, 0.85),
    // cicatriz de arpão
    risco('M27 -71L36 -62', '#bfe6d0', 1.3), risco('M29.5 -65L33.5 -69', '#bfe6d0', 1), risco('M32 -62.500L36 -66.5', '#bfe6d0', 1),
    // cracas que cresceram no lombo
    ...([[38, -50, 3.6], [41.5, -43.5, 2.8], [36, -42.5, 2.4]] as const).flatMap(([x, y, r]) => [forma(`M${x - r} ${y + r}L${x - r * 0.5} ${y - r}L${x + r * 0.5} ${y - r}L${x + r} ${y + r}Z`, DENTE, 2.5), chapa(bola(x, y - r * 0.9, r * 0.46, r * 0.3), '#4a3440')]),
  ]
  const cauda: Forma[] = [
    forma(liso([-6, -14], [10, -13], [26, -9], [38, -14], [44, -26], [50, -28], [54, -20], [48, -4], [34, 7], [14, 9], [-6, 8]), ESCURO, 7),
    ...([[8, -4], [18, -1], [28, 0], [37, -5], [44, -13]] as const).map(([x, y]) => risco(`M${x - 2.5} ${y - 1}C${x - 1} ${y + 2} ${x + 1} ${y + 2} ${x + 2.5} ${y - 1}`, ESCURO[1], 1.1)),
  ]
  const leque: Forma[] = [
    forma(liso([-4, 3], [-10, -6], [-19, -18], [-24, -33, 1], [-13, -28], [-9, -37, 1], [-1, -27], [6, -38, 1], [10, -27], [21, -32, 1], [18, -17], [11, -5], [4, 4]), NADADEIRA, 5),
    ...['M-2 0C-8 -8 -15 -18 -20 -28', 'M-1 -1C-4 -11 -7 -22 -8.5 -31', 'M1 -1C3 -12 4.5 -22 5.5 -31', 'M3 0C9 -9 14 -18 18 -27'].map((d) => risco(d, NADADEIRA[1], 1.1)),
  ]
  const crista: Forma[] = [
    forma(liso([4, -78, 1], [8, -92], [16, -103, 1], [19, -91], [31, -97, 1], [32, -83], [45, -84, 1], [43, -70], [56, -66, 1], [50, -55], [59, -47, 1], [50, -40], [44, -28, 1], [36, -50], [22, -72]), NADADEIRA, 5),
    ...['M10 -80C12 -88 14 -95 15.5 -100', 'M21 -76C24 -84 28 -90 30 -94', 'M32 -68C36 -74 40 -79 43.5 -82', 'M39 -56C45 -59 50 -63 54 -65', 'M43 -43C48 -44 53 -46 57 -47'].map((d) => risco(d, NADADEIRA[1], 1.2)),
  ]
  // Braço de perto e o de longe: ombro, antebraço com barbatana e mão de garras.
  const braco: Forma[] = [
    forma(liso([-9, -4], [2, -11], [11, -4], [9, 8], [2, 18], [-7, 21], [-12, 15], [-11, 5]), COURO, 6),
    risco('M-6 -3C0 -8 6 -5 7 1', COURO[4], 1.3, 0.7), risco('M-7 14C-4 17 0 16 2 13', COURO[1], 1),
  ]
  const mao = (r: Rampa): Forma[] => [
    forma(liso([3, 0, 1], [13, 3], [17, 13, 1], [9, 13], [11, 21, 1], [3, 17]), NADADEIRA, 3),
    ...[[-13, 20, 10, 0.65], [-8, 24, 11, 0.3], [-2, 25, 11, 0], [4, 22, 9, -0.35]].map(([x, y, c, g]) => garra(x!, y!, c!, g!)),
    forma(liso([-6, -5], [3, -5], [6, 4], [5, 12], [7, 20], [3, 26], [-3, 27.5], [-10, 26], [-15, 20], [-12, 13], [-8, 6]), r, 6),
    risco('M-10 21C-9 23 -8.5 24 -8 26M-4 22C-3.5 24 -3 25 -2.5 27M2 21C2.5 23 3 24 3 25.5', r[1], 1),
    risco('M-5 -1C-6.5 5 -9 10 -11.5 15', r[4], 1, 0.7),
  ]
  const cabeca: Forma[] = [
    // orelha de barbatana
    forma(liso([8, -78, 1], [17, -92], [30, -98, 1], [27, -87], [36, -83, 1], [28, -77], [33, -68, 1], [22, -69], [10, -68, 1]), NADADEIRA, 4),
    ...['M11 -76C17 -83 22 -89 27 -94', 'M12 -73C20 -77 27 -80 33 -82.5', 'M12 -70C19 -71 25 -70 30 -69.5'].map((d) => risco(d, NADADEIRA[1], 1.1)),
    forma(liso([15, -66], [17, -80], [9, -93], [-7, -97], [-21, -92], [-29, -83], [-39, -80], [-45, -73], [-44, -65], [-37, -62], [-22, -63], [-6, -60], [8, -56]), COURO, 9),
    // focinho claro e largo, com furos de bigode
    forma(liso([-29, -80], [-39, -78], [-43.5, -72], [-42.5, -65.5], [-36, -63.5], [-24, -64.5], [-15, -66], [-17, -74]), BARRIGA, 5, true),
    forma(liso([-46, -77, 1], [-41, -81], [-34, -80], [-33, -76], [-38, -73], [-44, -73.5]), ['#050d16', '#0a1c28', '#12303e', '#1d4654', '#4f8a92'], 3),
    ...([[-31, -73], [-26, -71], [-32, -68.5], [-25, -67]] as const).map(([x, y]) => chapa(bola(x, y, 0.9), '#1f6f76')),
    risco('M-43 -65C-32 -62.5 -18 -64 -6 -60C0 -58 5 -59 8 -63', '#08202e', 1.4),
    // presas grandes, como contam os relatos do litoral
    ...([[-37, 15, 3], [-27.5, 7, 2.2], [-19.5, 12, 2.7], [-11, 6, 2]] as const).map(([x, h, l]) => forma(liso([x - l, -64, 1], [x - l * 0.8, -63 + h * 0.6], [x - 0.3, -63.5 + h, 1], [x + l * 0.8, -63.5 + h * 0.5], [x + l, -63.5, 1]), DENTE, 2.8)),
    // olho aceso e sobrancelha de osso
    chapa(bola(-14, -80.5, 8.8, 7), '#08202e', 0.6), forma(bola(-14, -81, 6.8, 5.6), ['#08202e', '#d99a2e', '#ffd35c', '#fff3a0', '#fffff0'], 4),
    chapa(bola(-15.5, -80.8, 3.6, 4.6), '#ff7a3a'), chapa(bola(-15.7, -80.8, 1.3, 4.4), '#12081a'), chapa(bola(-12, -83.5, 1.3), '#ffffff'),
    forma(liso([-28, -82.5, 1], [-19, -88], [-7, -90.5], [1, -88, 1], [-4, -84.5], [-13, -83.5], [-24, -79, 1]), ESCURO, 3.5),
    risco('M-1 -80C2 -78 3 -75 2 -72M4 -84C8 -81 9 -76 8 -72', COURO[1], 1.1), risco('M-16 -92C-9 -94.5 -1 -94 5 -90', COURO[4], 1.5, 0.8),
    // brinco de anzol
    forma('M9 -66C9 -60 13 -58 15 -61L14 -62.500C13 -60.5 11 -62 11 -66Z', OURO, 1.5),
  ]
  const queixo: Forma[] = [
    forma(liso([10, -64, 1], [9, -53], [-4, -46.5], [-20, -47], [-32, -52], [-39, -61, 1], [-24, -64], [-6, -66]), ESCURO, 6),
    chapa(liso([-36, -60.5, 1], [-26, -54], [-10, -52], [4, -58, 1], [-4, -66], [-26, -66]), '#3a0a28'), chapa(liso([-28, -58, 1], [-18, -60], [-6, -58.5], [1, -60, 1], [-7, -54], [-19, -53.5]), '#e8587a'),
    ...([[-32.5, 7.5], [-23.5, 5], [-15.5, 5]] as const).map(([x, h]) => forma(`M${x - 2.1} -56.500L${x} ${-57 - h}L${x + 2.3} -55.500Z`, DENTE, 2)),
    risco('M-28 -50C-18 -46.5 -6 -47 4 -53', BARRIGA[2], 2.2),
  ]
  const bigode = (s: number): Forma[] => { const d = `M0 0C${-6} ${2 * s} ${-9} ${8 * s} ${-7} ${17}`; return [risco(d, '#150f1c', 3), risco(d, '#f0e2b4', 1.4)] }
  const alga1 = [forma(liso([-4, -3], [3, -4], [8, 6], [7, 14], [11, 22], [10, 34, 1], [5, 26], [1, 18], [0, 9]), SARGACO, 4), risco('M0 0C5 7 3 14 7 22C8 25 9 28 9.5 31', SARGACO[1], 0.9), forma(bola(8.5, 10.5, 2.2), SARGACO, 2)]
  const alga2 = [forma(liso([-4, -3], [3, -4], [5, 6], [9, 12], [6, 20], [8, 28, 1], [1, 23], [2, 14], [-3, 6]), SARGACO, 4), risco('M0 0C1 7 6 11 4 18C4 21 5 23 6 25', SARGACO[1], 0.9), forma(bola(0.2, 17, 2), SARGACO, 2)]
  // Ondas que cercam a base; a crista enrola para a esquerda, na direção do grupo.
  const onda = [
    forma(liso([-25, 9, 1], [-20, 3], [-18, -4], [-21, -9], [-28, -8, 1], [-26, -15], [-17, -19], [-7, -15], [1, -7], [11, 0], [22, 4], [35, 9, 1], [6, 12]), AGUA, 5),
    forma(liso([-28, -8, 1], [-26, -15.5], [-17, -19.5], [-7, -15.5], [2, -6.5, 1], [-5, -10], [-11, -12], [-15, -9], [-14, -4, 1], [-18, -9], [-22, -10]), ESPUMA, 2.5, true),
    risco('M-10 -5C-6 1 4 6 18 7M-15 2C-9 7 0 9 8 9.5', AGUA[4], 1.2, 0.9),
  ]
  const espuma = [chapa(`${bola(-9, 0, 6, 3.6)}${bola(-1, -1.5, 7, 4.5)}${bola(8, 0, 6, 3.4)}`, '#a5dcea'), chapa(`${bola(-9, -0.8, 5, 2.7)}${bola(-1, -2.5, 6, 3.4)}${bola(8, -0.8, 5, 2.5)}`, '#effdff')]
  const poca = [chapa(bola(14, 2, 62, 10.5), '#1c6fa6', 0.75), chapa(bola(14, 1.5, 54, 8), '#3aa2d0', 0.7), risco('M-34 0C-20 -4 0 -5 16 -4M30 6C44 5 54 3 60 0M-10 7C0 9 12 9 22 8', '#d8f8ff', 1.3, 0.8)]
  const gota = [chapa('M0 -3.200C1.2 -1.2 2.2 0 2.2 1.200C2.2 3.8 -2.2 3.8 -2.2 1.200C-2.2 0 -1.2 -1.2 0 -3.200Z', '#6fd0ea'), chapa(bola(-0.7, 1, 0.7), '#ffffff')]
  return { corpo, cauda, leque, crista, braco, bracoT: braco.map((x) => (x.rampa ? { ...x, rampa: ESCURO } : x)), mao: mao(COURO), maoT: mao(ESCURO), cabeca, queixo, bigode1: bigode(1), bigode2: bigode(0.2), alga1, alga2, onda, espuma, poca, gota }
}

/** Ipupiara, o monstro do mar dos primeiros relatos do litoral: presas, bigodes de foca e a maré que vem junto. */
export function desenharIpupiara(): Figura {
  const f = folhaDe('ipupiara', pecas)
  const e = { t: 0, andando: 0, fase: 0, feitico: 0, recua: 0, ataca: 0, queda: 0 }
  const dobra = (x: number, y: number) => {
    const alto = suave(-6, -80, y)
    const s = Math.sin(e.t * 1.6)
    return [
      alto * (Math.sin(e.t * 0.9) * 1.1 + e.recua * 6 - e.ataca * 9 + e.feitico * 3 + Math.sin(e.fase * 0.5) * 3 * e.andando) + (x - 10) * 0.018 * s * suave(0, -40, y),
      alto * (s * 1.2 + e.ataca * 6 - e.recua * 2 - e.feitico * 4 + e.queda * 14 + Math.abs(Math.sin(e.fase * 0.5)) * 2 * e.andando),
    ] as const
  }
  const solto = (nome: keyof typeof f, x: number, y: number) => { const m = new Membro(f[nome], 0, 0); m.cor.position.set(x, y); return m }
  const [corpo, crista] = [new Malha(f.corpo, dobra), new Malha(f.crista, dobra)]
  const leque = solto('leque', 48, -25)
  const cauda = solto('cauda', 24, -7).levar(leque, true)
  cauda.cor.scale.set(0.86)
  const bracoDe = (alto: 'braco' | 'bracoT', baixo: 'mao' | 'maoT', x: number, y: number) => {
    const mao = solto(baixo, -5, 16)
    return { alto: solto(alto, x, y).levar(mao), mao, x, y }
  }
  const [perto, longe] = [bracoDe('braco', 'mao', 17, -56), bracoDe('bracoT', 'maoT', -9, -54)]
  const cabeca = new Membro(f.cabeca, ...PESCOCO)
  const queixo = new Membro(f.queixo, 7, -63)
  const bigodes = [solto('bigode1', -37, -69), solto('bigode2', -31, -66)]
  cabeca.levar(queixo, true)
  for (const b of bigodes) cabeca.levar(b)
  const algas = ([['alga2', 12, -86, 0.9], ['alga1', 5, -92, 1], ['alga2', -5, -95.5, 0.95]] as const).map(([p, x, y, k]) => { const m = solto(p, x, y); m.cor.scale.set(k); return m })
  for (const a of algas) cabeca.levar(a)
  const poca = solto('poca', 0, 0)
  const ondas = ([[-20, -3, 0.95], [22, -2, 0.8], [58, -3, 0.9], [2, 0, 0.7], [42, 1, 0.72]] as const).map(([x, y, k], i) => ({ m: solto('onda', x, y), x, y, k, i }))
  const espumas = ([[-30, 2, 0.8], [-6, 3, 0.9], [18, 4, 1], [44, 4, 0.85], [66, 1, 0.7]] as const).map(([x, y, k], i) => ({ m: solto('espuma', x, y), x, y, k, i }))
  const gotas = new Soltas(f.gota, [[-26, -6, 0.9], [4, -4, 1.1], [30, -6, 0.8], [54, -10, 1], [70, -4, 0.9], [-12, -4, 0.7]], 36)
  const partes = [poca, cauda, crista, ...ondas.slice(1, 3).map((o) => o.m), longe.alto, corpo, cabeca, perto.alto, ondas[0]!.m, ...ondas.slice(3).map((o) => o.m), ...espumas.map((o) => o.m)]
  const tudo = juntar(partes)
  tudo.addChild(gotas.cor)
  const braco = new Container()
  let raiz: Container | null = null
  tudo.onRender = () => {
    Object.assign(e, momento(raiz!, braco))
    const { t, fase, andando, feitico, recua, ataca, queda } = e
    const v = Math.sin(t * 1.6)
    const [dx, dy] = dobra(...PESCOCO)
    cabeca.cor.position.set(PESCOCO[0] + dx, PESCOCO[1] + dy)
    cabeca.cor.rotation = Math.sin(t * 1.1) * 0.04 + recua * 0.12 - ataca * 0.08 + feitico * 0.24 - queda * 0.45 + Math.sin(fase * 0.5 + 1) * 0.05 * andando
    queixo.cor.rotation = -Math.max(0, Math.sin(t * 1.3)) * 0.05 - recua * 0.24 - ataca * 0.12 - feitico * 0.34 - queda * 0.2
    bigodes.forEach((b, i) => { b.cor.rotation = Math.sin(t * 2.1 + i * 1.4) * 0.16 + recua * 0.3 - ataca * 0.6 + andando * 0.2 })
    algas.forEach((a, i) => { a.cor.rotation = -0.35 - i * 0.42 + Math.sin(t * 1.7 + i) * 0.1 - cabeca.cor.rotation - ataca * 0.35 - feitico * 0.3 })
    // O braço de perto dá a patada; no feitiço os dois se erguem e chamam a maré.
    const por = (b: typeof perto) => { const [x, y] = dobra(b.x, b.y); b.alto.cor.position.set(b.x + x, b.y + y) }
    por(perto)
    por(longe)
    perto.alto.cor.rotation = v * 0.04 - recua * 1.7 + ataca * 0.85 - feitico * 2.3 + Math.sin(fase * 0.5) * 0.35 * andando - queda * 0.3
    perto.mao.cor.rotation = 0.1 + Math.sin(t * 1.6 - 0.6) * 0.06 + recua * 0.7 + ataca * 0.35 - feitico * 0.45
    longe.alto.cor.rotation = -0.12 + Math.sin(t * 1.6 + 1) * 0.06 + recua * 0.2 + ataca * 0.2 + feitico * 0.9 - Math.sin(fase * 0.5) * 0.35 * andando - queda * 0.5
    longe.mao.cor.rotation = 0.12 + Math.sin(t * 1.6 + 0.4) * 0.08 + feitico * 0.5
    cauda.cor.rotation = Math.sin(t * 1.4) * 0.05 + Math.sin(fase * 0.5) * 0.1 * andando - feitico * 0.12 + queda * 0.3
    leque.cor.rotation = 0.25 + Math.sin(t * 1.4 - 0.9) * 0.16 + Math.sin(fase * 0.5 - 1) * 0.3 * andando - ataca * 0.3
    const mare = (1 + feitico * 0.75 + ataca * 0.2 + andando * 0.25) * (1 - queda * 0.9)
    for (const { m, x, y, k, i } of ondas) {
      m.cor.position.set(x + Math.sin(t * 1.3 + i * 1.9) * 3 - ataca * 5, y + Math.sin(t * 2.1 + i * 2.3) * 0.8)
      m.cor.scale.set(k * (1 + Math.sin(t * 1.7 + i) * 0.06), k * (1 + Math.sin(t * 2.4 + i * 1.7) * 0.16) * mare)
      m.cor.skew.x = Math.sin(t * 1.9 + i) * 0.12
    }
    for (const { m, x, y, k, i } of espumas) {
      m.cor.position.set(x + Math.sin(t * 1.1 + i * 1.4) * 4, y)
      m.cor.scale.set(k * (1 + Math.sin(t * 1.8 + i * 2) * 0.12), k * (1 + Math.sin(t * 2.3 + i) * 0.2) * Math.max(0.3, 1 - queda))
    }
    gotas.andar(t, mare)
    for (const p of partes) p.copiar()
  }
  const figura = montar([sombra(66, 14), tudo], 1.9, 85.5, 46, { x: -34, y: -68 }, {
    braco,
    passo: (k, forca) => { e.fase = k; e.andando = forca },
    quadro: (t) => { e.t = t },
  })
  raiz = figura.raiz
  return figura
}
