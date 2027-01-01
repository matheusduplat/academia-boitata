import { ACO, AZUL, COURO, CREME, OURO, RUBI } from '../aluno/cores'
import { bola, chapa, forma, mistura, risco, tubo, type Forma, type Rampa } from '../aluno/pincel'
import { liso } from '../chefe/formas'
import { Chama, folhaDe, LINGUAS, Soltas } from '../chefe/montagem'
import { TINTA, type Figura } from '../tracos'
import { cenho, erguer, MADEIRA, olhao, OSSO, perninha, pisar, presa, rebite, solta } from './base'

const CASCA: Rampa = ['#45122a', '#8a2430', '#c8403a', '#f06a4c', '#ffb48a']
const CASCA_FUNDO: Rampa = ['#45122a', '#6b1c2c', '#9c2f34', '#c8503f', '#f06a4c']
const MURO: Rampa = ['#2c2a34', '#5c584e', '#8c8672', '#c2b998', '#efe8c8']
const ALGA: Rampa = ['#12332c', '#1f5a46', '#2f8a5e', '#57bd74', '#b0ec9a']

/** Siri de Muralha: carrega nas costas um pedaço do forte, com ameia e tudo. */
export function desenharSiri(): Figura {
  const pata = (r: Rampa): Forma[] => [forma(liso([-1.8, -1.5], [1.8, -2], [5.5, 1.5], [6.5, 6], [5.5, 13, 1], [3.5, 7], [2.6, 3.8], [-1.5, 1.8]), r, 2.5)]
  // Duas pontas; a de cima é a que fecha.
  const garra = (r: Rampa): Forma[] => [
    forma(tubo([0, 0, 2.4], [-4.5, -4, 2.2], [-4, -10, 2.4]), r, 3),
    forma(liso([-4, -9], [-10, -12], [-13, -18.5], [-11.5, -25], [-7.5, -29, 1], [-8, -23], [-6.5, -19.5], [-3.8, -18.5], [-1, -14], [-1, -10.5]), r, 4), risco('M-10.800 -22C-11.500 -18.500 -9.500 -15 -6.500 -13.500', r[4], 1, 0.7),
    ...[[-8.3, -24.3], [-7.4, -21.2]].map(([x, y]) => forma(bola(x!, y!, 1), OSSO, 1)),
  ]
  const pinca = (r: Rampa): Forma[] => [forma(liso([-3, 2], [-2.6, -4], [0, -8.5], [-0.8, -14, 1], [4.5, -9], [5, -2], [2.5, 3]), r, 3.5), ...[[-1, -7.6], [-1.9, -4.7]].map(([x, y]) => forma(bola(x!, y!, 0.9), OSSO, 1))]
  const f = folhaDe('siri', () => ({
    pataF: pata(CASCA), pataT: pata(CASCA_FUNDO), garraF: garra(CASCA), garraT: garra(CASCA_FUNDO), pincaF: pinca(CASCA), pincaT: pinca(CASCA_FUNDO),
    corpo: [
      // muralha nas costas
      forma(liso([-14, -25, 1], [-14.5, -33.5, 1], [-9, -33.500, 1], [-9, -30, 1], [-4.5, -30, 1], [-4.5, -34.5, 1], [3, -34.500, 1], [3, -30, 1], [7.5, -30, 1], [7.5, -33.5, 1], [13.5, -33.5, 1], [14, -24, 1]), MURO, 4),
      risco('M-14 -28.500L13.800 -28.300M-8 -28.500L-8 -25M-1 -30L-1 -28.500M5 -28.300L5 -25M10 -30L10 -28.400', MURO[1], 0.8), forma(liso([-15, -33.5, 1], [-11.5, -34.8], [-8.5, -33.300, 1], [-9.5, -31, 1], [-11.2, -32.2], [-13, -29, 1]), ALGA, 1.5),
      forma(liso([-17, -22.5, 1], [-16, -26.5, 1], [15.5, -26.3, 1], [17, -22, 1]), MURO, 2.5),
      // casca larga, com espinhos nas pontas
      forma(liso([-26, -19, 1], [-19, -22.5], [-8, -24], [0, -24.5], [8, -24], [19, -22.5], [26, -18.5, 1], [20, -12.5], [15, -7], [5, -4.5], [-5, -4.5], [-15, -7], [-20, -12.5]), CASCA, 7),
      risco('M10 -20.500C14 -19.800 17.500 -18 19 -16', CASCA[4], 1.2, 0.8), ...[[11, -15, 1.7], [15, -12.3, 1.2], [9.5, -11, 1.1]].map(([x, y, r]) => forma(bola(x!, y!, r!), CREME, 1)),
      chapa(liso([-13, -8], [-4, -6], [5, -6], [13, -8, 1], [6, -4.8], [-5, -4.8]), CREME[2], 0.6),
      ...olhao(-10, -16.5, 3.6, 3.6, '#fff8b8', '#e8b41e', -0.28), ...olhao(-0.6, -16.8, 3.3, 3.5, '#fff8b8', '#e8b41e', -0.3), cenho(-15, -21.5, -6.6, -19.2, CASCA_FUNDO, 1.6), cenho(4, -21.7, -4, -19.2, CASCA_FUNDO, 1.6),
      chapa(liso([-10, -10.5, 1], [-5.3, -11.5], [-0.5, -10.5, 1], [-2.5, -8], [-5.3, -7.3], [-8.2, -8]), '#4a0c1e'), presa(-7.8, -10.6, 2, 0.9), presa(-2.8, -10.6, 2, 0.9),
      risco('M-6.500 -7C-7 -5.800 -7.500 -5 -7 -4M-4 -7C-3.700 -5.800 -3.200 -5 -3.700 -4', '#dff4f4', 0.7, 0.7),
    ],
  }))
  const patas = ([['pataT', -13, -13, -1], ['pataT', 15, -13, 1], ['pataF', -18, -12.5, -1], ['pataF', 19, -12.5, 1]] as const).map(([n, x, y, s]) => { const p = solta(f, n, x, y); p.cor.scale.x = s; return { p, s } })
  const [corpo, garraF, garraT, pincaF, pincaT] = [solta(f, 'corpo', 0, 0), solta(f, 'garraF', -18, -13), solta(f, 'garraT', 19, -14), solta(f, 'pincaF', -2.5, -12.5), solta(f, 'pincaT', -2.5, -12.5)]
  garraF.levar(pincaF)
  garraT.levar(pincaT)
  garraT.cor.scale.x = -1
  return erguer([garraT, ...patas.map((x) => x.p), corpo, garraF], { altura: 78, raio: 46, ponta: { x: -58, y: -66 }, sombra: 50 }, (e, tudo) => {
    const { t } = e
    const y = Math.sin(t * 2.2) * 0.5 - Math.abs(Math.sin(e.fase)) * 1.2 * e.andando + e.recua * 1.5
    corpo.cor.y = y
    patas.forEach(({ p, s }, i) => { p.cor.rotation = s * (Math.sin(e.fase + i * 1.6) * 0.35 * e.andando - e.queda * 0.6) })
    garraF.cor.y = -13 + y
    garraF.cor.rotation = Math.sin(t * 2.2 + 0.5) * 0.06 + e.recua * 0.55 - e.ataca * 0.95 + e.feitico * 0.25
    garraT.cor.y = -14 + y
    garraT.cor.rotation = -Math.sin(t * 2.2) * 0.06 - e.feitico * 0.25 - e.recua * 0.2
    // Estala as garras de vez em quando; no golpe, abre e fecha.
    const estala = Math.max(0, Math.sin(t * 5) * Math.sin(t * 0.9)) * 0.35
    pincaF.cor.rotation = estala + e.recua * 0.6 - e.ataca * 0.1 + e.feitico * 0.5
    pincaT.cor.rotation = Math.max(0, Math.sin(t * 5 + 2) * Math.sin(t * 0.9 + 2)) * 0.35 + e.feitico * 0.5
    tudo.rotation = Math.sin(e.fase) * 0.04 * e.andando
  })
}

const PENA: Rampa = ['#2a3350', '#6d84a6', '#b3c6d8', '#f1f6f8', '#ffffff']
const PENA_FUNDO: Rampa = ['#2a3350', '#566c90', '#8aa2be', '#c3d4e2', '#f1f6f8']
const BICO: Rampa = ['#5a2018', '#b85a1a', '#ee922a', '#ffc24a', '#fff0a0']

/** Gaivota Náufraga: gorro de marujo, olho de quem vai roubar o seu peixe. */
export function desenharGaivota(): Figura {
  const asa = (r: Rampa): Forma[] => [
    forma(liso([-5, 2], [-4, -6], [3, -14], [14, -21], [27, -25, 1], [24.5, -19.5], [30, -18, 1], [25, -14], [28.5, -11, 1], [21, -8.5], [22, -4.5, 1], [13, -2], [5, 4]), r, 5),
    chapa(liso([20, -23.2], [27, -25, 1], [24.5, -19.5], [30, -18, 1], [25, -14], [28.5, -11, 1], [21.5, -10], [21, -16]), '#2f3c5c', 0.9), risco('M1 -3C7 -10 13 -14 20 -17M4 -1C10 -7 15 -9.500 21 -11.500M6 1C11 -3 15 -5 20 -6.500', r[1], 0.9), risco('M-2 -5C4 -12 10 -17 17 -20', r[4], 1.1, 0.8),
  ]
  const f = folhaDe('gaivota', () => ({
    asaF: asa(PENA), asaT: asa(PENA_FUNDO),
    corpo: [
      forma(liso([12, -5], [22, -7.5, 1], [20, -3.5], [25, -2, 1], [20, 0], [22, 3.5, 1], [12, 3]), PENA_FUNDO, 3), forma(liso([-14, -5], [-7, -8.5], [5, -7.5], [14, -5], [17, -1], [12, 4.5], [2, 8.5], [-8, 7.5], [-14, 2.5]), PENA, 6), risco('M-3 5.500L-1 4.500M2 6.500L4 5M7 5L9 3.500', PENA[2], 0.9),
    ],
    pes: [...[0, 4.5].flatMap((x) => [risco(`M${x} 0L${x + 4} 5.500`, TINTA, 2.6), risco(`M${x} 0L${x + 4} 5.500`, BICO[2], 1.3), forma(liso([x + 3, 4.5, 1], [x + 9.5, 5, 1], [x + 7.3, 7], [x + 8.3, 9.3, 1], [x + 5, 8.3], [x + 3, 10, 1]), BICO, 1.5)])],
    cabeca: [
      forma(liso([9, 7, 1], [9.5, -1], [6.5, -7.5], [0, -9.5], [-6.5, -7], [-8.8, -0.5], [-6.5, 5], [-1, 9], [4, 11, 1]), PENA, 5), chapa(bola(-3, 4.8, 2.6, 1.4), '#ff8a7a', 0.35),
      ...olhao(-2.6, -0.8, 3.7, 3.9, '#eaffff', '#3db8e0', -0.28), cenho(-8, -4.8, 1.8, -4.4, PENA_FUNDO, 1.3),
      // gorro de marujo
      forma(liso([-8.3, -6.5, 1], [-1, -8.8], [8, -6, 1], [9.3, -10, 1], [0, -13.2], [-8.5, -10.8, 1]), PENA, 2.5), forma(liso([-7, -11.2], [-6, -15], [0, -17], [6.5, -14.5], [7.8, -10.4], [0, -13]), PENA, 3), risco('M-7.800 -8.700C-2 -11 4 -10.700 8.500 -8', AZUL[2], 1.2), chapa(bola(1, -17, 1.1), RUBI[3]),
    ],
    bicoCima: [forma(liso([2, -2.2, 1], [-5, -3.2], [-12, -1.800], [-15.5, 1.5], [-15, 4.2, 1], [-12, 1.6], [-5, 1.6], [2, 2, 1]), BICO, 3), risco('M-4 -.800L-6.500 -.5', BICO[0], 0.9), chapa(bola(-12.3, 0, 1, 0.8), '#e0503f')],
    bicoBaixo: [forma(liso([2, -0.8, 1], [-6, 0], [-11.5, 0.6, 1], [-6, 3], [1.5, 3, 1]), BICO_FUNDO, 2)],
    lenco: [forma(liso([-7, -4, 1], [0, -2], [6.5, -5, 1], [8, -1, 1], [0, 2], [-7, -0.5, 1]), RUBI, 2.5), forma(liso([-2.5, 0.5, 1], [1.5, 0.8, 1], [0.5, 5], [2, 9, 1], [-2, 7], [-5.5, 8.5, 1], [-4, 4]), RUBI, 2.5)],
    alga: [forma(tubo([0, 0, 1.3], [2, 5, 1.4], [-0.5, 10, 1.2], [1.5, 14.5, 0.7]), ALGA, 1.5)],
  }))
  const [asaF, asaT, corpo, pes, cab, cima, baixo, lenco, alga] = [solta(f, 'asaF', 0, -5), solta(f, 'asaT', -3, -5), solta(f, 'corpo', 0, 0), solta(f, 'pes', 5, 6), solta(f, 'cabeca', -15, -9), solta(f, 'bicoCima', -8.5, 1.5), solta(f, 'bicoBaixo', -8.5, 3.2), solta(f, 'lenco', -13, -0.5), solta(f, 'alga', 2, 5.5)]
  cab.levar(baixo, true).levar(cima)
  return erguer([asaT, pes, alga, corpo, lenco, cab, asaF], { altura: 124, raio: 34, ponta: { x: -56, y: -66 }, sombra: 26 }, (e, tudo) => {
    const ritmo = e.t * 7.5
    const bate = Math.sin(ritmo)
    asaF.cor.rotation = -0.1 + bate * 0.5 - e.recua * 0.5 + e.ataca * 0.5 + e.queda
    asaF.cor.scale.y = 0.82 + bate * -0.26
    asaT.cor.rotation = -0.45 + bate * 0.45 - e.recua * 0.5 + e.ataca * 0.5 + e.queda
    asaT.cor.scale.y = 0.82 + bate * -0.26
    cab.cor.rotation = Math.sin(e.t * 1.9) * 0.05 + e.feitico * 0.3 + e.recua * 0.25 - e.ataca * 0.2
    cab.cor.position.set(-15 - e.ataca * 5 + e.recua * 2, -9 + Math.sin(ritmo - 0.6) * 0.6)
    lenco.cor.x = -13 - e.ataca * 2.5
    baixo.cor.rotation = -0.06 - Math.max(0, Math.sin(e.t * 3.1) * Math.sin(e.t * 0.8)) * 0.35 - e.recua * 0.45 - e.feitico * 0.5
    pes.cor.rotation = Math.sin(ritmo - 1) * 0.1 - e.ataca * 0.7 + e.andando * -0.3
    alga.cor.rotation = Math.sin(e.t * 2.7) * 0.2 - e.andando * 0.4
    tudo.position.set(0, -30 + bate * 1.6 + Math.sin(e.t * 1.7) * 2 - e.recua * 5 + e.ataca * 6 + e.queda * 22)
    tudo.rotation = Math.sin(e.t * 1.4) * 0.04 + e.recua * 0.15 - e.ataca * 0.2
  })
}
const BICO_FUNDO: Rampa = ['#5a2018', '#8f4118', '#c97220', '#ee922a', '#ffc24a']

/** Barril de Pólvora: pavio curto, em todos os sentidos. */
export function desenharPolvora(): Figura {
  const f = folhaDe('polvora', () => ({
    pernaT: perninha(MADEIRA, COURO, 9, 2.4), pernaF: perninha(MADEIRA, COURO, 9, 2.6),
    pavio: [forma(tubo([0, 1, 1.3], [0.5, -4, 1.2], [4, -6.5, 1.2], [6, -10, 1.1]), OSSO, 1.5), risco('M-.600 -1.500L1.500 -2.500M.5 -4.800L2.600 -4.500M3.800 -7.600L5 -6', OSSO[1], 0.6)],
    corpo: [
      forma(liso([-14, -43, 1], [-17.3, -34], [-18, -26], [-17.3, -17], [-14, -8.5, 1], [0, -6.8], [14, -8.5, 1], [17.3, -17], [18, -26], [17.3, -34], [14, -43, 1]), MADEIRA, 7),
      risco('M-8.500 -42C-11 -30 -11 -20 -8.500 -8.500M0 -42L0 -7.500M8.500 -42C11 -30 11 -20 8.500 -8.500', MADEIRA[1], 1), risco('M-13 -38C-15 -30 -15 -22 -13.500 -14', MADEIRA[4], 1, 0.5), risco('M11 -24C12.500 -23 12.500 -21 11.500 -19.500M3 -13C4.500 -12.300 5.500 -12.500 6.500 -13.200', MADEIRA[1], 0.7),
      forma(bola(0, -43, 14, 3.9), MADEIRA, 3), chapa(bola(0, -42.8, 11, 2.6), MADEIRA[1]), chapa(bola(0, -42.5, 7, 1.5), '#1d1420'),
      forma(liso([-15.9, -39.5, 1], [0, -36.3], [15.9, -39.5, 1], [17.2, -35, 1], [0, -31.800], [-17.2, -35, 1]), ACO, 2.5), forma(liso([-17.3, -17.5, 1], [0, -14.5], [17.3, -17.5, 1], [15.9, -13, 1], [0, -10], [-15.9, -13, 1]), ACO, 2.5),
      ...[-12, 12].flatMap((x) => [rebite(x, -36), rebite(x, -14.2)]),
      // rosto furioso, entre os aros
      ...olhao(-7, -26, 3.7, 3.7, '#fff0c0', '#ff8a1e', -0.26), ...olhao(3.8, -26, 3.4, 3.6, '#fff0c0', '#ff8a1e', -0.3), cenho(-12.5, -31, -3.2, -28.600, COURO, 1.5), cenho(9, -31, 0.4, -28.600, COURO, 1.5),
      chapa(liso([-8, -18.5, 1], [-5, -20.5], [1.5, -20.5], [5, -18.5, 1], [2, -16.8], [-5, -16.8]), '#f7efd8'), risco('M-8 -18.500C-5 -21 1.500 -21 5 -18.500C1.500 -16.300 -5 -16.300 -8 -18.500ZM-7 -18.600L4 -18.600M-4.600 -20.300L-4.600 -16.900M-1.500 -20.500L-1.500 -16.700M1.600 -20.300L1.600 -16.900', TINTA, 0.8),
    ],
    braco: [forma(tubo([0, 0, 2.2], [-5, 3, 2.1], [-8, -2, 2.1]), MADEIRA, 2.5), forma(bola(-8.5, -4, 2.8), COURO, 2.5)],
    bomba: [forma(bola(0, 0, 7.4), ['#08080f', '#14141f', '#232433', '#3a3d52', '#8088a4'], 6), chapa(bola(-2.8, -2.8, 2, 1.3), '#dfe8f4', 0.85), forma(liso([1.5, -8.5, 1], [5.5, -7, 1], [4.700, -4.8, 1], [0.8, -6.3, 1]), ACO, 1.5)],
    ...LINGUAS,
  }))
  const [pT, pF, pavio, corpo, braco, bomba] = [solta(f, 'pernaT', 5.5, -9), solta(f, 'pernaF', -5.5, -9), solta(f, 'pavio', 0, -43), solta(f, 'corpo', 0, 0), solta(f, 'braco', -16, -24), solta(f, 'bomba', -11, -9)]
  braco.levar(bomba, true)
  const fogo = new Chama(f, 6, -53, 12, 0, 1)
  const fagulhas = new Soltas(f.brasa, [[5, -56, 1.1], [8, -54, 0.9], [4, -52, 0.8], [7, -58, 0.7]], 13)
  return erguer([fogo, pavio, pT, pF, corpo, braco], { altura: 114, raio: 35, ponta: { x: -50, y: -64 }, sombra: 34 }, (e, tudo) => {
    const { t } = e
    // Ele treme de raiva; quanto mais perto do golpe, mais treme.
    const raiva = Math.sin(t * 31) * (0.12 + e.recua * 0.5 + e.feitico * 0.6)
    const y = pisar(e, pT, pF)
    corpo.cor.position.set(raiva, y)
    pavio.cor.position.set(raiva, -43 + y)
    const forca = (1 + e.recua * 0.5 + e.feitico * 0.8) * (1 - e.queda * 0.95)
    fogo.cor.position.set(6 + raiva, -53 + y)
    fogo.arder(t, forca, e.andando * 0.4)
    fagulhas.andar(t, forca)
    braco.cor.position.set(-16 + raiva, -24 + y)
    braco.cor.rotation = Math.sin(t * 2.3) * 0.07 + e.recua * 1.2 - e.ataca * 0.9 + e.feitico * 0.7
    tudo.rotation = Math.sin(e.fase) * 0.09 * e.andando + Math.sin(t * 2.3) * 0.015
  }, [fagulhas.cor])
}

const CAPA_VELHA: Rampa = ['#101c30', '#173a4a', '#215a66', '#318088', '#74c0b8']

/** Sentinela Vazia: a armadura continua de guarda, sem ninguém dentro. */
export function desenharSentinela(): Figura {
  const perna = (r: Rampa): Forma[] => [
    forma(tubo([0, 0, 3], [0, 9, 2.6]), r, 3), forma(bola(0, 8, 3.1, 2.7), r, 2.5), forma(liso([-3, 10, 1], [3, 10, 1], [3.1, 17], [3.6, 20, 1], [-6.5, 20, 1], [-6.3, 17.8], [-3.2, 16]), r, 3), risco('M-4.700 18L2.900 18', r[1], 0.7),
  ]
  const ACO_FUNDO: Rampa = ['#1b2238', '#39486a', '#5b708e', '#8ba1b6', '#c3d4dd']
  const f = folhaDe('sentinela', () => ({
    pernaF: perna(ACO), pernaT: perna(ACO_FUNDO),
    capa: [forma(liso([-6, 0, 1], [4, -1, 1], [9, 10], [12, 21], [15, 31, 1], [10.5, 28.5], [8.5, 35, 1], [5, 30], [1, 34.500, 1], [-1, 28], [-5, 31, 1], [-5, 14]), CAPA_VELHA, 5), risco('M1 6C4 14 6 20 7.500 27M-3 8C-2 15 -1.500 20 -1.500 25', CAPA_VELHA[1], 1), chapa(bola(8.5, 21, 1.4, 1.9), '#101c30', 0.8)],
    tronco: [
      // saiote de tiras, cinto e couraça
      ...[-7.5, -2.5, 2.5, 7.5].map((x) => forma(liso([x - 2.700, -24, 1], [x + 2.7, -24, 1], [x + 3, -16.5, 1], [x, -15, 1], [x - 3, -16.5, 1]), ACO, 2.5)),
      forma(liso([-10.5, -46, 1], [-5, -48.5], [5, -48.5], [10.5, -46, 1], [12, -38], [10.5, -29], [9, -23.5, 1], [0, -22], [-9, -23.5, 1], [-11.5, -30], [-12.5, -38]), ACO, 6),
      risco('M-1.500 -47C-3.200 -40 -3 -32 -1.500 -25', ACO[1], 0.9), risco('M-9 -42C-10 -37 -9.500 -33 -8.500 -30', ACO[4], 1.2, 0.9), risco('M4 -40L8 -36L6.500 -33M5 -30L7.500 -28.500', ACO[1], 0.8), chapa(bola(6, -42, 1.3, 0.9), '#a8603a', 0.5), chapa(bola(-6.5, -27.5, 1.6, 0.9), '#a8603a', 0.45),
      forma(liso([-10.5, -26.5, 1], [0, -24.800], [10, -26.5, 1], [10, -22.800, 1], [0, -21], [-10.300, -22.8, 1]), COURO, 2), forma(liso([-3.5, -26, 1], [2, -26, 1], [2, -20.800, 1], [-3.5, -20.8, 1]), OURO, 2), chapa('M-2.100 -24.600L.6 -24.600L.6 -22.200L-2.100 -22.200Z', COURO[1]),
      // gola: por dentro só há escuro
      forma(bola(-0.5, -47.5, 7, 2.6), ACO, 2), chapa(bola(-0.5, -47.3, 5.2, 1.5), '#0c0a18'),
    ],
    vazio: [chapa(liso([-8.5, -3], [-8, 6], [-4, 11.5], [1, 12.5], [6, 9], [8, 2], [7.5, -4]), '#0b0a1a'), chapa(liso([-6.5, 0], [-6, 6], [-3, 9.5], [1, 10.3], [4.5, 7], [6, 1]), '#16213a'), chapa(bola(-4.2, 2.3, 2.7, 2), '#2fa8c0', 0.5), chapa(bola(2.9, 2.3, 2.5, 1.9), '#2fa8c0', 0.5), chapa(liso([-7, 0.6, 1], [-4, 1], [-2, 2.800, 1], [-4.5, 3.9]), '#a8fbff'), chapa(liso([5.5, 0.6, 1], [2.9, 1], [0.9, 2.8, 1], [3.3, 3.9]), '#a8fbff'), chapa(bola(-4.4, 2.4, 0.9), '#ffffff'), chapa(bola(2.8, 2.4, 0.8), '#ffffff')],
    elmo: [
      // pluma, morrião e presilhas do queixo
      forma(liso([1, -14, 1], [4, -19], [10, -20], [16, -15.5], [17.5, -8, 1], [13.5, -11], [14, -5.500, 1], [9.5, -9], [5, -10]), RUBI, 3.5), risco('M4 -14.500C8 -17 12 -15.500 15 -11.500', RUBI[1], 0.8),
      forma(liso([-15.5, -3.5, 1], [-9, -6], [-7.5, -11], [-2, -16], [5, -15], [8.5, -10], [9.5, -5.5], [14, -4.5, 1], [7, 0.5], [-1, 1.8], [-9, 0]), ACO, 5), forma(liso([-8.5, -9.5], [-3, -17], [4, -18], [9.5, -11, 1], [4, -14.5], [-2.5, -13.5]), ACO, 2.5), risco('M-12 -3C-5 -.800 4 -.800 11 -3.200', OURO[3], 1.1), ...[-5, 0, 5].map((x) => chapa(bola(x, -5.5 + Math.abs(x) * 0.1, 0.75), OURO[3])), chapa(bola(4, -10, 1.3, 0.9), '#a8603a', 0.5),
      forma(liso([7, 0, 1], [9.5, -1.5, 1], [8.8, 5], [5, 11, 1], [6, 5]), ACO_FUNDO, 2),
    ],
    ombroT: [forma(tubo([0, 1, 2.7], [3, 8, 2.5], [1, 14, 2.3]), ACO_FUNDO, 3), forma(bola(0, 0, 4.8, 4.3), ACO_FUNDO, 3.5), forma(bola(0.8, 15.5, 2.7), COURO, 2.5)],
    braco: [
      // alabarda
      forma(tubo([-9.5, 31, 1.2], [-9.5, -26, 1.2]), MADEIRA, 1.5), forma(bola(-9.5, 31.500, 1.6), ACO, 1.5),
      forma(liso([-9.5, -42, 1], [-7.2, -32], [-8, -25, 1], [-11, -25, 1], [-11.8, -32]), ACO, 2.5), forma(liso([-10.5, -28, 1], [-16, -30.5], [-20.5, -28.500, 1], [-19, -23], [-20, -17, 1], [-15, -18.5], [-10.5, -21.5, 1]), ACO, 3), risco('M-18.500 -27C-17.500 -24 -17.700 -21 -18.300 -19', ACO[4], 1, 0.9), forma(liso([-8.5, -27, 1], [-3.5, -25, 1], [-8.5, -22.500, 1]), ACO, 1.5), forma('M-11.3 -20.500L-7.700 -20.500L-7.700 -17L-11.300 -17Z', OURO, 1.5), risco('M-11 -16L-13 -9M-8 -16L-7 -9.500', RUBI[3], 1.2),
      forma(tubo([0, 0, 2.9], [-3.5, 7, 2.7], [-8, 6, 2.5]), ACO, 3), forma(bola(-9.5, 5, 3.2), COURO, 2.5), risco('M-12 3.800L-9.500 3.500M-12 5.800L-9.500 5.600', COURO[0], 0.6), forma(bola(0, -0.5, 5, 4.5), ACO, 3.5), rebite(-0.5, -0.5),
    ],
  }))
  const [pT, pF, capa, tronco, vazio, elmo, ombroT, braco] = [solta(f, 'pernaT', 4.5, -20), solta(f, 'pernaF', -4.5, -20), solta(f, 'capa', 5, -46), solta(f, 'tronco', 0, 0), solta(f, 'vazio', 0, 0), solta(f, 'elmo', 0, 0), solta(f, 'ombroT', 11, -43), solta(f, 'braco', -11, -42.5)]
  const cab = elmo.levar(vazio, true)
  return erguer([capa, pT, pF, ombroT, tronco, cab, braco], { altura: 142, raio: 35, ponta: { x: -38, y: -136 }, sombra: 34 }, (e, tudo) => {
    const { t } = e
    const y = pisar(e, pT, pF, 0.55) + Math.sin(t * 1.6) * 0.25
    tronco.cor.y = y
    // O elmo flutua sobre a gola: não há pescoço.
    cab.cor.position.set(-0.5 - e.ataca * 1.5, -61 + y + Math.sin(t * 1.6) * 1 + e.queda * 10)
    cab.cor.rotation = Math.sin(t * 0.9) * 0.05 - e.ataca * 0.07 + e.feitico * 0.08 + e.queda * 0.4
    vazio.cor.alpha = 1 - e.queda * 0.7
    capa.cor.y = -46 + y
    capa.cor.rotation = Math.sin(t * 1.9) * 0.04 - e.andando * 0.35 - e.ataca * 0.15
    capa.cor.skew.x = Math.sin(t * 1.3) * 0.05
    ombroT.cor.y = -43 + y
    ombroT.cor.rotation = Math.sin(e.fase) * 0.4 * e.andando + Math.sin(t * 1.6) * 0.03
    braco.cor.y = -42.5 + y
    braco.cor.rotation = Math.sin(t * 1.6 + 1) * 0.02 + e.recua * 0.35 - e.ataca * 0.6 + e.feitico * 0.3
    tudo.rotation = -e.andando * 0.03
  })
}

const LULA: Rampa = ['#143038', '#256a68', '#3f9c8e', '#74d0b4', '#c8f7d8']
const CASACO: Rampa = ['#0e1230', '#1a2450', '#28397a', '#3f59a8', '#8aa6e0']
const CASACO_FUNDO: Rampa = ['#0e1230', '#141b3e', '#1e2b5e', '#2f4488', '#3f59a8']

/** Capitão Náufrago: afundou com o navio e voltou com barba de polvo. */
export function desenharCapitao(): Figura {
  const tentaculo = (k: number, r: Rampa): Forma[] => [forma(tubo([0, 0, 2.5], [-0.8 * k, 5, 2.3], [0.7 * k, 10, 1.9], [-0.5 * k, 15, 1.4], [-3 * k, 18, 0.8]), r, 2.5), ...[4, 8, 12].map((y, i) => chapa(bola(-0.9 * k + i * 0.3, y, 0.75 - i * 0.1), mistura(r[4], '#ffffff', 0.3), 0.8))]
  const f = folhaDe('capitao', () => ({
    pau: [forma(liso([-3.5, -2, 1], [3.5, -2, 1], [2.3, 8], [1.700, 20, 1], [-1.7, 20, 1], [-2.3, 8]), MADEIRA, 3), forma('M-2.400 4L2.400 4L2.200 7L-2.200 7Z', OURO, 1.5), risco('M-.5 9L-.3 17', MADEIRA[1], 0.7)],
    bota: [forma(liso([-4, -2, 1], [4, -2, 1], [4, 12], [4.8, 20, 1], [-8.5, 20, 1], [-8.3, 16.5], [-4, 14]), ['#0c0a16', '#1a1828', '#2b2940', '#454363', '#8886ac'], 4), forma(liso([-5, 4, 1], [5, 4, 1], [5, 8, 1], [-5, 8, 1]), COURO, 2), risco('M-7.500 18L4 18', '#0c0a16', 0.8)],
    abas: [forma(liso([-14, 0, 1], [14, 0, 1], [18, 12], [19, 23, 1], [14, 20], [10.5, 25.500, 1], [6, 20.5], [2, 24.5, 1], [-2, 20], [-7, 25, 1], [-10.5, 20], [-16, 23.5, 1], [-16.5, 12]), CASACO, 6), risco('M-9 3C-11 10 -11.500 14 -11 19M8 3C10.500 10 11 14 10.500 20', CASACO[1], 1), chapa(liso([-3.5, 0, 1], [3.5, 0, 1], [6, 19, 1], [2, 22.500, 1], [-2, 18.5], [-5.5, 21, 1]), CASACO[0], 0.75)],
    tronco: [
      forma(liso([-14.5, -62, 1], [-5, -64.5], [7, -64.5], [16.5, -62, 1], [17.5, -52], [15, -40], [14.5, -33, 1], [0, -31.5], [-14, -33, 1], [-14.5, -42], [-16.5, -52]), CASACO, 7),
      // camisa rasgada, botões e galões
      forma(liso([-6.5, -64, 1], [7, -64, 1], [5, -48], [5.5, -33, 1], [-5, -33, 1], [-4.5, -48]), CREME, 4), risco('M0 -50L1 -44L-.5 -38M-3 -41L2.500 -40', CREME[1], 0.7),
      risco('M-7 -63.500C-4.500 -52 -5 -42 -5.700 -33.500M7.600 -63.500C5.500 -52 5.700 -42 6.200 -33.500', OURO[3], 1.5), ...[-55, -48, -41].flatMap((y) => [forma(bola(-9.3, y, 1.3), OURO, 1), forma(bola(10.2, y, 1.3), OURO, 1)]),
      forma(liso([-15, -38.5, 1], [0, -36.5], [15.3, -38.5, 1], [15, -33.5, 1], [0, -31.300], [-14.5, -33.5, 1]), COURO, 2.5), forma(liso([-4, -39, 1], [5, -39, 1], [5, -30.5, 1], [-4, -30.5, 1]), OURO, 2.5), chapa('M-1.800 -36.800L2.800 -36.800L2.800 -32.700L-1.800 -32.700Z', COURO[1]),
      forma(liso([11, -33, 1], [12.5, -30], [10, -25.5, 1], [14.5, -28]), ALGA, 1.5),
    ],
    cabeca: [
      forma(liso([-10.5, -18], [-12, -9], [-10, 0], [-3, 4.5], [5, 4.500], [11, 0], [12.5, -9], [11, -18], [0, -21]), LULA, 6), forma(liso([10.5, -11], [16, -14, 1], [14.5, -9], [17, -6, 1], [11.5, -5]), LULA, 2),
      ...[[8, -2, 1.3], [5.5, 1, 0.9], [9.3, -6, 0.8]].map(([x, y, r]) => chapa(bola(x!, y!, r!), LULA[1], 0.7)),
      ...olhao(-5.5, -9.5, 4, 4.2, '#f4ffe0', '#ffb82e', -0.26), cenho(-11, -15, -1, -12.3, LULA_FUNDO, 1.6),
      // tapa-olho
      risco('M-11.500 -14.500C-2 -18 6 -14 12.500 -5', TINTA, 1.5), chapa(liso([0.5, -13.5, 1], [5.5, -14.5], [10.3, -12, 1], [9.5, -7], [5.5, -5], [1.5, -7.500]), TINTA), chapa(liso([2.5, -12.300, 1], [6, -12.8], [8, -11.3, 1], [5, -10.5]), '#4a4664', 0.8),
      // bicorne com caveira e craca
      forma(liso([-20, -17.5, 1], [-17, -25], [-9, -31.5], [0, -35.5], [10, -31.5], [18, -25], [22, -17, 1], [12, -19], [0, -20.5], [-11, -19.5]), ['#0c0a1e', '#181836', '#262850', '#3d4278', '#8088c0'], 6),
      risco('M-18.500 -19C-10 -22 -3 -23 1 -23C8 -22.800 14 -21 20.300 -18.500', OURO[3], 1.800), risco('M-15.500 -25C-9 -30 -4 -32.500 0 -33.800', '#8088c0', 1, 0.6),
      forma(liso([-3.8, -29], [0, -32], [3.800, -29], [3.2, -26, 1], [1.8, -24.200, 1], [-1.8, -24.2, 1], [-3.2, -26, 1]), OSSO, 2), chapa(bola(-1.5, -28.2, 1.100), TINTA), chapa(bola(1.5, -28.2, 1.1), TINTA), risco('M-.6 -25.500L-.6 -24.300M.6 -25.500L.6 -24.300', TINTA, 0.5),
      ...[[13, -24.5, 2], [16, -21.700, 1.5]].flatMap(([x, y, r]) => [forma(bola(x!, y!, r!), CREME, 1.5), chapa(bola(x!, y!, r! * 0.42), TINTA)]),
    ],
    t1: tentaculo(1, LULA), t2: tentaculo(-0.8, LULA_FUNDO), t3: tentaculo(0.7, LULA),
    bracoT: [forma(tubo([0, 1, 4.4], [4, 10, 4.1], [2.5, 19, 3.9]), CASACO_FUNDO, 4), forma(tubo([-2, 19.5, 2], [6.5, 19.5, 2]), OURO, 2), forma(tubo([2.3, 22.5, 1.7], [2, 27, 1.5], [-1.5, 30, 1.3], [-4, 27.5, 1.1]), ACO, 2.5), forma(liso([-5, -2, 1], [-2, -5.5], [4, -5.2], [7.5, -1, 1], [1, 0.8]), OURO, 2.5), risco('M-3.500 0L-3.700 4M-1 .8L-1 5M1.800 .8L2 5M4.600 .2L5 4.200', OURO[3], 1.3)],
    braco: [
      // sabre erguido
      forma(liso([-17.5, -4.5, 1], [-23.5, -12], [-28, -23], [-29, -38, 1], [-24.5, -28], [-19.5, -18], [-13.5, -8, 1]), ACO, 3.5), risco('M-27.300 -31C-25 -21 -21 -13 -16.500 -7.500', ACO[1], 0.7), forma(liso([-21.5, -2.500], [-17.5, -7], [-11, -9.5], [-11.3, -6.8], [-16, -4], [-18.5, 0.5]), OURO, 2.5),
      forma(tubo([0, 0, 4.7], [-6, 7, 4.4], [-13, 3.5, 4]), CASACO, 4), forma(tubo([-11, 0, 2], [-13.5, 7, 2]), OURO, 2), forma(bola(-16.3, 1, 3.900), LULA, 3), risco('M-19.300 -.3L-16.700 -.6M-19.400 1.800L-16.800 1.700', LULA[1], 0.65), forma(liso([-6.5, 0.5, 1], [-4.5, -5], [2, -5.5], [5.5, -1.5, 1], [-0.5, 0.8]), OURO, 2.5),
    ],
  }))
  const [pau, bota, abas, tronco, cab, bracoT, braco] = [solta(f, 'pau', -6.5, -20), solta(f, 'bota', 7.5, -20), solta(f, 'abas', 0, -35), solta(f, 'tronco', 0, 0), solta(f, 'cabeca', -1, -64), solta(f, 'bracoT', 16, -58), solta(f, 'braco', -14, -58)]
  const barba = ([['t2', -8.500, -1], ['t2', 5.8, -0.5], ['t1', -5.5, 1], ['t3', 2.5, 1.5], ['t1', -1.5, 2.2]] as const).map(([n, x, y]) => solta(f, n, x, y))
  for (const b of barba) cab.levar(b)
  return erguer([bracoT, bota, pau, abas, tronco, braco, cab], { altura: 188, raio: 50, ponta: { x: -84, y: -160 }, sombra: 50 }, (e, tudo) => {
    const { t } = e
    const y = pisar(e, bota, pau, 0.45) + Math.sin(t * 1.5) * 0.35
    tronco.cor.y = y
    abas.cor.y = -35 + y
    abas.cor.skew.x = Math.sin(t * 1.4) * 0.03 - e.andando * 0.2 + Math.sin(e.fase) * 0.08 * e.andando
    abas.cor.scale.y = 0.9 + Math.sin(t * 1.9) * 0.012
    cab.cor.position.set(-1 - e.ataca * 2, -64 + y + Math.sin(t * 1.5 - 0.5) * 0.5 + e.queda * 6)
    cab.cor.rotation = Math.sin(t * 1.1) * 0.03 + e.recua * 0.06 - e.ataca * 0.08
    barba.forEach((b, i) => {
      b.cor.rotation = Math.sin(t * 2.4 + i * 1.3) * 0.16 + (i - 2) * 0.02 - e.ataca * 0.3 - e.andando * 0.2 + Math.sin(t * 9 + i) * 0.25 * e.feitico
      b.cor.scale.y = 1 + Math.sin(t * 2.4 + i * 1.7) * 0.06 + e.feitico * 0.15
    })
    bracoT.cor.y = -58 + y
    bracoT.cor.rotation = Math.sin(t * 1.5) * 0.04 + Math.sin(e.fase) * 0.3 * e.andando - e.feitico * 0.6
    braco.cor.y = -58 + y
    // A cena pede menos giro de quem é alto; o sabre compensa aqui.
    braco.cor.rotation = Math.sin(t * 1.5 + 1) * 0.04 + e.recua * 1.1 - e.ataca * 2 + e.feitico * 0.5
    tudo.rotation = Math.sin(e.fase) * 0.04 * e.andando - e.ataca * 0.04
  })
}
const LULA_FUNDO: Rampa = ['#143038', '#1d5154', '#2f7c74', '#4fa892', '#74d0b4']
