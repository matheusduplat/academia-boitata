import { ACO, COURO, OURO, RUBI } from '../aluno/cores'
import { bola, chapa, forma, risco, tubo, type Forma, type Rampa } from '../aluno/pincel'
import { liso } from '../chefe/formas'
import { Chama, folhaDe, LINGUAS, Malha, Soltas } from '../chefe/montagem'
import { TINTA, type Figura } from '../tracos'
import { cenho, erguer, LATAO, MADEIRA, olhao, OSSO, perninha, pisar, presa, rebite, solta } from './base'

const FULIGEM: Rampa = ['#1b1228', '#33264a', '#54446f', '#7d6c9a', '#b3a3cc']
const FULIGEM_ESCURA: Rampa = ['#1b1228', '#281d3b', '#41335a', '#5e4f7a', '#7d6c9a']
const ROSA: Rampa = ['#4a1c30', '#a04a5c', '#d4808a', '#f4aeb0', '#ffdcd6']

/** Rato de Fuligem: ladrão de cozinha, de lenço vermelho e faca roubada. */
export function desenharRato(): Figura {
  const f = folhaDe('rato', () => ({
    cauda: [forma(tubo([0, 0, 2], [7, 3.5, 1.9], [15, 2, 1.7], [19, -5, 1.4], [17, -12, 1.1], [13, -13, 0.8], [12.5, -10.5, 0.5]), ROSA, 2), risco('M5 1.5L4.5 4.5M9 1.8L9 4.8M13 1L14 3.8M16.5 -1.5L18.5 .2M17.5 -5.5L20 -5M17.2 -9L19.4 -9.8', ROSA[1], 0.6)],
    pernaT: perninha(FULIGEM_ESCURA, ROSA, 9, 2.5), pernaF: perninha(FULIGEM, ROSA, 9, 2.7),
    corpo: [
      forma(liso([-6, -26], [-10.5, -18], [-9.5, -9.5], [-3, -6], [5, -6], [10.5, -9.5], [11.5, -17], [7, -26]), FULIGEM, 6),
      chapa(liso([-7.5, -21], [-9, -14], [-6.5, -8.5], [-2, -7.5], [0, -14], [-2, -21]), '#c9bcdc', 0.8),
      risco('M-7.5 -16.5L-6 -15.2M-5.5 -12L-4 -10.8M-4.2 -17.5L-2.9 -16.2', FULIGEM[2], 0.7),
      // colete remendado
      forma(liso([-5.5, -25.5, 1], [-1.5, -20], [-0.8, -12], [-2.2, -5.2, 1], [5.5, -4.6], [11.8, -8, 1], [12.8, -16.5], [8, -26, 1]), COURO, 5),
      risco('M0 -8C4 -6.9 8 -7.6 11 -9.3', COURO[1], 0.7), forma('M4.2 -15.5L9.8 -16.3L10.3 -10.8L4.9 -10.2Z', MADEIRA, 2), risco('M5.6 -16.6L5.8 -14.6M8 -17L8.3 -14.9M5.7 -11.2L6 -9.2M8.3 -11.6L8.6 -9.6', OSSO[2], 0.7),
      chapa(bola(-0.1, -17.5, 0.8), OURO[3]), chapa(bola(0.1, -12.5, 0.8), OURO[3]),
    ],
    cabeca: [
      forma(bola(-8.2, -16, 6, 6.4), FULIGEM_ESCURA, 4), chapa(bola(-8.4, -15.4, 3.8, 4.2), ROSA[2]),
      forma(liso([8.6, -2], [9, -10.5], [3, -16.5], [-5, -15], [-11, -9], [-18.5, -4], [-22.3, -1.2], [-20.8, 1.3], [-12, 3.2], [-2, 4.6], [5.5, 3.4]), FULIGEM, 6),
      // focinho claro e bochecha
      chapa(liso([-21, -1.5], [-15, -3.2], [-8, -1], [-3, 2.6], [-10, 3], [-19, 1.2]), '#c9bcdc', 0.75), risco('M-20 .8C-16 2.4 -12 1.6 -9 -.5', FULIGEM[0], 0.9),
      // tufo sujo de fuligem
      forma(liso([-3, -13.5, 1], [-5, -20, 1], [-0.5, -17.5], [0.5, -22.5, 1], [4, -17.5], [7.5, -20, 1], [7, -12, 1]), FULIGEM_ESCURA, 2),
      forma(bola(9.5, -14.5, 7.6, 7.9), FULIGEM, 5), chapa(bola(9, -13.8, 5, 5.3), ROSA[2]), chapa(bola(9.8, -12.8, 3.6, 3.9), ROSA[3]),
      ...olhao(-5.4, -6.2, 3.2, 3.5, '#fff3a8', '#f2b21c'), cenho(-10.5, -9.2, -1.6, -10.4, FULIGEM_ESCURA, 1.5),
      chapa(bola(1.5, -2.5, 2.4, 1.5), '#1b1228', 0.28), chapa(bola(-12, -4.5, 1.6, 1), '#1b1228', 0.25),
      forma(bola(-22, -1.8, 2.1, 1.9), ROSA, 2), chapa(bola(-22.6, -2.6, 0.6), '#ffffff'),
      forma('M-17.4 1.2L-17 5.2L-14.9 5.2L-14.4 1.4Z', OSSO, 1.5), risco('M-16 2L-16 5', OSSO[1], 0.5),
      risco('M-17 -1.5L-25 -5M-17 -.3L-26 1M-16 .8L-23.500 5', '#e6ddf2', 0.55, 0.9),
    ],
    lenco: [forma(liso([-8, -26.5, 1], [-1, -23], [8.5, -26.5, 1], [9.5, -22.5], [0, -18.8], [-9, -22, 1]), RUBI, 3), ...[[-5, -23.3], [0, -21.2], [5, -22.8]].map(([x, y]) => chapa(bola(x!, y!, 0.7), OSSO[3]))],
    ponta: [forma(liso([-1, -1.5, 1], [5, -1], [10, 2, 1], [7, 3], [8, 6.5, 1], [3, 4.5], [-1, 1.5, 1]), RUBI, 2.5)],
    braco: [
      // a faca sai do punho, apontada para cima
      forma(liso([-10.5, 0.5, 1], [-15, -7], [-18.5, -14.5, 1], [-13, -11], [-8, -5], [-6.8, -2, 1]), ACO, 3), risco('M-14.8 -9.4L-9.8 -2.600', ACO[1], 0.6),
      forma('M-12 1.2L-6.6 -3.2L-5.6 -1.9L-11 2.5Z', OURO, 1.5), forma(tubo([-8, 0.5, 1.5], [-4.8, 4.8, 1.7]), MADEIRA, 2),
      forma(tubo([0, 0, 2.7], [-3.5, 4.5, 2.4], [-6.8, 2.4, 2.1]), FULIGEM, 3), forma(bola(-7.4, 1.7, 2.3), ROSA, 2.5), risco('M-9 .9L-7.3 .6M-9.100 2.2L-7.3 2', ROSA[1], 0.55),
    ],
  }))
  const [cauda, pT, pF, corpo, cab, lenco, ponta, braco] = [solta(f, 'cauda', 8, -9), solta(f, 'pernaT', 4, -9), solta(f, 'pernaF', -4.5, -9), solta(f, 'corpo', 0, 0), solta(f, 'cabeca', 0, -25), solta(f, 'lenco', 0, 0), solta(f, 'ponta', 8, -23.5), solta(f, 'braco', -5, -16.5)]
  corpo.levar(lenco).levar(ponta)
  return erguer([cauda, pT, pF, corpo, cab, braco], { altura: 92, raio: 29, ponta: { x: -37, y: -51 }, sombra: 30 }, (e, tudo) => {
    const { t } = e
    const y = pisar(e, pT, pF) + Math.sin(t * 5) * 0.25
    corpo.cor.y = y
    cab.cor.position.set(-e.ataca * 2 + e.recua, -25 + y + Math.sin(t * 5 + 0.6) * 0.5)
    cab.cor.rotation = Math.sin(t * 2.6) * 0.04 + e.recua * 0.1 - e.ataca * 0.1 + e.feitico * 0.14
    braco.cor.position.set(-5, -16.5 + y)
    braco.cor.rotation = Math.sin(t * 2.6 + 1) * 0.06 + e.recua * 0.95 - e.ataca * 1.1 + e.feitico * 0.7
    cauda.cor.rotation = Math.sin(t * 3.4) * 0.16 - e.recua * 0.25 - e.andando * 0.2 + e.queda * 0.3
    ponta.cor.rotation = Math.sin(t * 4.1) * 0.14 - e.andando * 0.35
    tudo.rotation = -e.andando * 0.07
  })
}

const ROXO: Rampa = ['#26103a', '#4a2269', '#73399a', '#a25fcb', '#dba6f2']
const ROXO_ESCURO: Rampa = ['#26103a', '#3a1a55', '#582a7a', '#7b429f', '#a25fcb']

/** Morcego de Porão: quase só asa, orelha e sorriso. */
export function desenharMorcego(): Figura {
  const asa = (r: Rampa, fundo: string): Forma[] => [
    forma(liso([1, -3], [-6, -13], [-16, -20.5, 1], [-26, -15], [-33, -2, 1], [-27.5, -2.5], [-24, 6, 1], [-19, 0.5], [-14, 8.5, 1], [-9, 2.5], [-2, 7.5, 1], [1.5, 3]), r, 5),
    chapa(liso([-3, -3], [-15, -16], [-19, -1.5], [-14, 5, 1], [-9, 0], [-3, 4, 1]), fundo, 0.5),
    risco('M-16 -19.500C-22 -14 -24 -5 -24 4.5M-16 -19.500C-17 -11 -15 0 -14 7', r[0], 1.1), risco('M-2 -5C-7 -12 -11 -16.500 -15.500 -19', r[4], 0.9, 0.7),
    forma(liso([-17.6, -19.5, 1], [-18.5, -23], [-15.5, -26.5, 1], [-15, -23], [-14.2, -19.8, 1]), OSSO, 2),
  ]
  const f = folhaDe('morcego', () => ({
    asaF: asa(ROXO, '#e07fd0'), asaT: asa(ROXO_ESCURO, '#a25fcb'),
    pes: [-3.4, 3.4].flatMap((x) => [forma(liso([x - 2, 9, 1], [x - 2.6, 13.6, 1], [x - 1, 12.2], [x, 14.8, 1], [x + 1, 12.2], [x + 2.4, 13.4, 1], [x + 2, 9, 1]), LATAO, 1.5)]),
    corpo: [
      // orelhas
      forma(liso([1.5, -9, 1], [3, -18], [10.5, -27, 1], [13, -17], [9.5, -6, 1]), ROXO_ESCURO, 4), chapa(liso([4.5, -10, 1], [6, -17], [10, -22.5, 1], [10.5, -15], [8.5, -8, 1]), '#e58ab8'),
      forma(liso([-10, -6, 1], [-14, -17], [-12.5, -27, 1], [-5, -19], [-2, -9, 1]), ROXO, 4), chapa(liso([-9, -9, 1], [-11.5, -17], [-11.3, -22.5, 1], [-6.5, -16], [-4.5, -9.5, 1]), '#f6a6cc'),
      // pelo arrepiado em volta
      forma(liso([-11, -5], [-13.5, 0, 1], [-11.5, 1.5], [-13, 6, 1], [-9, 7], [-8.5, 11, 1], [-4, 9.8], [-1, 13, 1], [3, 10], [7.5, 11.5, 1], [8.5, 7.5], [12.5, 6.5, 1], [11.3, 2], [13.3, -1, 1], [10.5, -6], [5, -11], [2, -14.5, 1], [0, -11.8], [-3, -14, 1], [-5, -10.5]), ROXO, 6),
      chapa(liso([-9, 4], [-6, 7], [-5.5, 9.5, 1], [-3, 8], [-0.5, 11, 1], [2, 8.5], [5.5, 9.5, 1], [7, 6], [8, 3, 1], [0, 3.5]), '#efd6fa', 0.85),
      ...olhao(-5.6, -2.8, 3.9, 4.2, '#fff6b8', '#f5b81e', -0.25), ...olhao(4, -2.8, 3.5, 4, '#fff6b8', '#f5b81e', -0.3),
      cenho(-11, -7.8, -2, -5.2, ROXO_ESCURO, 1.5), cenho(8.8, -7.6, 1, -5.2, ROXO_ESCURO, 1.5),
      chapa(liso([-1.9, 0.6, 1], [-0.9, -0.5], [0.2, 0.6, 1], [-0.9, 2]), ROXO[0]),
      // sorriso largo
      chapa(liso([-7.8, 2.8, 1], [-1, 4.6], [6.5, 2.6, 1], [3.5, 7.4], [-1, 8.6], [-5.3, 7.2]), '#3d0a24'), chapa(liso([-4, 7], [-1, 5.8], [2.4, 7], [-1, 8.3]), '#ff7a90'),
      presa(-5, 3.6, 3.6, 1.1), presa(3.4, 3.6, 3.6, 1.1), risco('M-7.800 2.8C-3 4.9 2 4.8 6.5 2.6', ROXO[0], 0.9),
    ],
  }))
  const [asaF, asaT, pes, corpo] = [solta(f, 'asaF', -7, -2), solta(f, 'asaT', 7, -2), solta(f, 'pes', 0, 0), solta(f, 'corpo', 0, 0)]
  return erguer([asaT, asaF, pes, corpo], { altura: 124, raio: 34, ponta: { x: -14, y: -66 }, sombra: 24 }, (e, tudo) => {
    const ritmo = e.t * 12
    const bate = Math.sin(ritmo)
    // Encolhe as asas antes do bote e as abre no golpe.
    const fecha = e.recua * 0.55 + e.queda * 0.9
    asaF.cor.rotation = bate * 0.42 + e.feitico * 0.3 - e.recua * 0.5 + e.ataca * 0.35 - e.queda
    asaF.cor.scale.set(1 - fecha * 0.5, 0.9 + bate * 0.14)
    asaT.cor.rotation = -asaF.cor.rotation
    asaT.cor.scale.set(-(1 - fecha * 0.5) * 0.94, 0.9 + bate * 0.14)
    corpo.cor.scale.set(1 + e.ataca * 0.08 + e.feitico * 0.1, 1 + e.feitico * 0.1 + Math.sin(ritmo + 1) * 0.02)
    pes.cor.rotation = Math.sin(ritmo - 0.8) * 0.08 + e.andando * 0.3
    tudo.position.set(0, -35 - bate * 1.8 + Math.sin(e.t * 2) * 2.4 - e.recua * 4 + e.ataca * 6 + e.queda * 20)
    tudo.rotation = Math.sin(e.t * 1.5) * 0.05 - e.andando * 0.14 + e.recua * 0.18 - e.ataca * 0.22
  })
}

const CERA: Rampa = ['#4d2c3a', '#b3835e', '#e6c490', '#fff3d4', '#ffffff']

/** Vela Perdida: o castiçal ganhou pés, e ela luta com o próprio apagador. */
export function desenharVela(): Figura {
  const f = folhaDe('vela', () => ({
    pernaT: perninha(LATAO, LATAO, 8, 1.9), pernaF: perninha(LATAO, LATAO, 8, 2.1),
    corpo: [
      // alça e prato do castiçal
      forma(`${tubo([13, -11, 1.5], [20, -11.5, 1.5], [22, -17, 1.5], [18, -20.5, 1.4], [14.5, -17, 1.2])}`, LATAO, 2),
      forma(liso([-17.5, -14.5, 1], [-15, -9.5], [-8, -7], [8, -7], [15, -9.5], [17.5, -14.5, 1], [0, -13]), LATAO, 5), forma(bola(0, -14.5, 17.5, 3.8), LATAO, 3), chapa(bola(0, -14.2, 14, 2.4), LATAO[2]),
      // corpo de cera, com poça na base e o topo derretido
      forma(liso([-9.3, -38.5], [-9.4, -28], [-9.6, -18], [-12.5, -14.5], [-5, -12.6], [6, -12.5], [12.5, -14.2], [9.8, -18], [9.5, -28], [9.3, -39], [5, -42], [-5, -42]), CERA, 6),
      forma(liso([-10.2, -38], [-10.8, -31], [-9.2, -28.6], [-7.6, -31], [-7, -35.5], [-4.6, -36.5], [-3, -34.2], [-0.6, -36.8], [2.6, -37], [4, -32], [3.8, -28.4], [5.6, -26.6], [7.2, -29], [7.4, -34], [9.4, -33], [10.6, -36], [10, -41], [5, -44.2], [-4, -44], [-9, -41.6]), [CERA[0], CERA[1], '#f3dcb4', '#fffaf0', '#ffffff'], 3),
      chapa(bola(0, -42, 6, 1.5), '#ffcf70'), risco('M0 -41.5L.4 -46', TINTA, 1.5),
      chapa(liso([6.6, -25], [8, -20], [8.5, -14.6], [5, -13.8], [6, -19]), CERA[1], 0.3),
      // rosto
      ...olhao(-4.9, -25.8, 2.9, 3.4, '#fff6c8', '#ff9a2e', -0.28), ...olhao(3, -25.8, 2.6, 3.2, '#fff6c8', '#ff9a2e', -0.3),
      risco('M-9 -30.800L-2.600 -28.700M6.4 -30.600L1 -28.700', TINTA, 1.4),
      chapa(bola(-7.4, -21, 1.4, 0.9), '#ff7a4a', 0.4), chapa(bola(5.6, -21, 1.4, 0.9), '#ff7a4a', 0.4),
      chapa(liso([-4.8, -20.2, 1], [-1, -21.2], [3, -20.2, 1], [1.8, -16.8], [-1, -15.8], [-3.8, -17]), '#571222'), chapa(liso([-2.9, -16.9], [-0.9, -18.2], [1.2, -16.9], [-0.9, -16.2]), '#ff8a5c'), presa(-2.9, -20.5, 1.9, 0.8), presa(1.2, -20.4, 1.9, 0.8),
    ],
    braco: [
      forma(tubo([-6.2, 15, 1], [-6.2, -14, 1]), MADEIRA, 1.5), forma(bola(-6.2, 15.5, 1.5), LATAO, 1.5),
      forma(liso([-11.2, -12.5, 1], [-8.8, -18], [-7.6, -22.5, 1], [-4.8, -22.5, 1], [-3.6, -18], [-1.2, -12.5, 1], [-6.2, -11.2]), LATAO, 4), risco('M-10 -15C-7.5 -14 -5 -14 -2.400 -15', LATAO[1], 0.8), forma(bola(-6.2, -23.8, 1.6), LATAO, 1.5),
      forma(tubo([0, 0, 2], [-3, 2.8, 1.9], [-5.4, 2, 1.8]), CERA, 2.5), forma(bola(-6.2, 1.7, 2.3), CERA, 2.5), risco('M-7.700 1L-6 .7M-7.800 2.4L-6.1 2.2', CERA[1], 0.55),
    ],
    ...LINGUAS,
  }))
  const [pT, pF, corpo, braco] = [solta(f, 'pernaT', 4.5, -8), solta(f, 'pernaF', -4.5, -8), solta(f, 'corpo', 0, 0), solta(f, 'braco', -9, -23)]
  const chamas = [new Chama(f, -2.4, -43.5, 11, -0.28, 1), new Chama(f, 2.8, -43.5, 10, 0.3, 2), new Chama(f, 0.2, -43, 23, 0, 4)]
  const brasas = new Soltas(f.brasa, [[-4, -50, 1], [4, -52, 0.8], [0, -56, 0.9]], 16)
  return erguer([pT, pF, ...chamas, corpo, braco], { altura: 120, raio: 30, ponta: { x: 0, y: -98 }, sombra: 30 }, (e, tudo) => {
    const { t } = e
    const y = pisar(e, pT, pF)
    corpo.cor.y = y
    // A cera amolece um pouco: ela estica e encolhe ao respirar.
    corpo.cor.scale.y = 1 + Math.sin(t * 2.4) * 0.012 - e.recua * 0.05 + e.feitico * 0.05
    const forca = (1 + e.feitico * 0.55 + e.ataca * 0.3 - e.recua * 0.25) * (1 - e.queda * 0.95)
    for (const c of chamas) { c.cor.y = c.y * corpo.cor.scale.y + y; c.arder(t, forca, e.andando * 0.35 - e.ataca * 0.3) }
    brasas.andar(t, forca)
    braco.cor.y = -23 + y
    braco.cor.rotation = Math.sin(t * 2.1) * 0.05 + e.recua * 0.7 - e.ataca * 0.95 + e.feitico * 0.3
    tudo.rotation = Math.sin(e.fase) * 0.05 * e.andando + Math.sin(t * 1.7) * 0.012
  }, [brasas.cor])
}

const LINGUA: Rampa = ['#4a1030', '#a02a50', '#d84f74', '#ff88a0', '#ffc8cc']
const POLVO: Rampa = ['#2c1030', '#5e2550', '#8f3f6e', '#c4668f', '#f0a3ba']

/** Caixote Assombrado: abriu a tampa, mostrou os dentes. */
export function desenharCaixote(): Figura {
  const pata = (r: Rampa): Forma[] => [
    forma(tubo([0, -2, 3.6], [0, 3, 3.6]), r, 3), forma(liso([-6.4, 8.5, 1], [-6.2, 5], [-2, 2.6], [3, 3], [5.4, 5.6], [5.4, 8.5, 1]), r, 3.5),
    ...[-4.9, -1.2, 2.6].map((x) => forma(`M${x - 1.5} 8.7L${x - 0.9} 5.8L${x + 1.6} 8.7Z`, OSSO, 1.2)),
  ]
  const f = folhaDe('caixote', () => ({
    pataT: pata(['#2c1030', '#43193b', '#6b2f54', '#96497a', '#c4668f']), pataF: pata(POLVO),
    fundo: [
      forma(liso([-20.5, -30, 1], [-20, -48, 1], [20, -44, 1], [20.5, -30, 1]), ['#1a0814', '#1a0814', '#2c0c1e', '#3d1128', '#5a1a34'], 5), chapa(bola(1, -32, 17, 5), '#ffb43a', 0.55), chapa(bola(1, -31, 11, 3), '#ffe9a0', 0.7),
    ],
    olhos: [
      forma(tubo([-5, 12, 1.6], [-7, 5, 1.5], [-6.5, 1, 1.6]), POLVO, 2), forma(tubo([5, 12, 1.5], [6.8, 5, 1.4], [6, 0, 1.5]), POLVO, 2),
      ...olhao(-6.5, -1.5, 4.3, 4.5, '#f4ffb8', '#9be03a', -0.25, true), ...olhao(5.8, -2.2, 3.9, 4.1, '#f4ffb8', '#9be03a', -0.28, true),
    ],
    caixa: [
      ...[-16.4, -9.8, -3.2, 3.4, 10, 16.6].map((x, i) => presa(x, -32.5, i % 2 ? -6.8 : -5, 2.5)),
      forma(liso([-21.5, -33.5, 1], [-10, -33], [10, -33], [21.5, -33.5, 1], [21, -20], [20.3, -7, 1], [0, -6.6], [-20.3, -7, 1], [-21, -20]), MADEIRA, 7),
      // tábuas, veios e nós
      risco('M-21 -24.500C-8 -23.800 8 -25 21 -24.300M-20.600 -15.500C-8 -14.800 8 -16 20.6 -15.300', MADEIRA[1], 1.1), risco('M-20.500 -23.300C-8 -22.600 8 -23.800 20.5 -23.100M-20.200 -14.300C-8 -13.600 8 -14.800 20.2 -14.100', MADEIRA[4], 0.5, 0.55),
      risco('M-14 -29C-11 -30.500 -9 -28 -6 -29M8 -19.500C11 -21 13 -18.500 16 -19.800M-13 -10.500C-10 -11.800 -8 -9.500 -5 -10.600', MADEIRA[1], 0.7), risco(bola(9.5, -28.9, 2.1, 1), MADEIRA[1], 0.7),
      // cantoneiras de ferro
      ...([[-21.9, -16.4], [16.4, 21.9]] as const).flatMap(([a, b]) => [forma(liso([a, -34.2, 1], [b, -34.2, 1], [b, -20], [b - 0.4, -6.3, 1], [a + 0.9, -6.3, 1], [a, -20]), ACO, 3), rebite((a + b) / 2, -30.5), rebite((a + b) / 2, -10)]),
      risco('M-20 -27L-18 -24.500L-19 -22', ACO[1], 0.7),
      // fechadura arrombada
      forma(liso([-5, -28.5, 1], [5, -28.5, 1], [5, -19.5], [0, -16.5, 1], [-5, -19.5]), OURO, 3), chapa(bola(0, -24, 1.7), TINTA), chapa('M-.8 -23.500L.8 -23.500L1.5 -19.300L-1.5 -19.300Z', TINTA), risco('M3 -28L1.800 -26L3.600 -24.400', OURO[1], 0.7),
    ],
    lingua: [
      forma(liso([7, -2], [-2, -4.5], [-10, -2], [-16, 5], [-17.8, 14], [-15, 19.5], [-11, 17], [-9.4, 9], [-5, 4], [4, 3.5]), LINGUA, 5), risco('M2 -.500C-5 -1 -11 3 -13.5 14', LINGUA[1], 0.9), chapa(bola(-14, 8.5, 0.9, 1.6), '#ffffff', 0.5), chapa(bola(-15.4, 20.8, 1, 1.5), '#c8f0f0', 0.9),
    ],
    tampa: [
      ...[-38.4, -31.6, -24.8, -18, -11.2, -4.4].map((x, i) => presa(x, 0, i % 2 ? 6 : 4.4, 2.5)),
      forma(liso([-43.5, 1, 1], [-43, -6], [-33, -11.5], [-21, -13], [-9, -11.5], [1, -6], [1.8, 1, 1], [-21, 0.4]), MADEIRA, 6),
      risco('M-42 -3.500C-30 -7.500 -12 -7.500 .4 -3.500', MADEIRA[1], 1.1), risco('M-41 -2.400C-30 -6.300 -12 -6.300 -.400 -2.400', MADEIRA[4], 0.5, 0.55), risco('M-28 -9.800C-25 -11 -22 -9.300 -18 -10.300', MADEIRA[1], 0.7),
      ...([[-39.8, -34], [-7.6, -1.800]] as const).map(([a, b], i) => forma(liso([a, 1.3, 1], [a + (i ? 0 : 1.4), -5], [a + (i ? 0 : 1.8), -9.2 - (i ? 2.2 : 0), 1], [b + (i ? -1 : 0), -11.4 + (i ? 3.2 : 0), 1], [b, -5], [b, 1.3, 1]), ACO, 3)), rebite(-36.5, -2), rebite(-4.6, -2),
    ],
  }))
  const [pT, pF, fundo, olhos, caixa, lingua, tampa] = [solta(f, 'pataT', 11, -8.5), solta(f, 'pataF', -11, -8.5), solta(f, 'fundo', 0, 0), solta(f, 'olhos', 0, -40), solta(f, 'caixa', 0, 0), solta(f, 'lingua', -5, -33), solta(f, 'tampa', 21, -46)]
  return erguer([pT, pF, fundo, olhos, caixa, lingua, tampa], { altura: 126, raio: 43, ponta: { x: -32, y: -70 }, sombra: 50 }, (e, tudo) => {
    const { t } = e
    tudo.y = pisar(e, pT, pF, 0.5) * 1.5
    // Respira pela tampa; no golpe ela escancara e fecha de uma vez.
    const abre = Math.abs(Math.sin(t * 1.6)) * 0.05 + e.recua * 0.26 + e.feitico * 0.2 - e.ataca * 0.16 - e.queda * 0.2
    tampa.cor.rotation = 0.05 + abre
    tampa.cor.y = -45.5 - abre * 6 + e.ataca * 4
    olhos.cor.y = -39.5 + Math.sin(t * 2.4) * 0.9 - e.recua * 2 + e.ataca * 3
    olhos.cor.x = Math.sin(t * 0.9) * 1.2 - e.ataca
    lingua.cor.rotation = Math.sin(t * 2.8) * 0.1 + e.andando * Math.sin(e.fase) * 0.15 + e.ataca * 0.5
    lingua.cor.scale.set(1 + e.ataca * 0.35, 1 + Math.sin(t * 2.8 + 1) * 0.03)
    tudo.rotation = Math.sin(e.fase) * 0.05 * e.andando + e.recua * 0.05 - e.ataca * 0.05
  })
}

const ALMA: Rampa = ['#173440', '#3c7480', '#78b0b2', '#bfe6dc', '#f4fff8']
const LENCOL: Rampa = ['#173440', '#2f5d6b', '#4f8490', '#7fb4b8', '#bfe6dc']
const FARDA: Rampa = ['#101628', '#1d2c48', '#2d4668', '#446a92', '#86b0cc']

/** Zelador Esquecido: fantasma de cartola que ainda guarda as chaves do casarão. */
export function desenharZelador(): Figura {
  const f = folhaDe('zelador', () => ({
    manto: [
      forma(liso([-14, -52, 1], [-20, -38], [-23, -20], [-24, -4], [-21, 0, 1], [-17, -4.5], [-12, 1.5, 1], [-7.5, -4], [-2.5, 1.5, 1], [2.5, -4], [8, 1.5, 1], [13, -4], [18, 1, 1], [22, -4], [25.5, -2, 1], [26, -16], [23.5, -36], [17, -52, 1]), LENCOL, 7),
      risco('M-13 -38C-16 -26 -16.500 -16 -15.500 -7M-3 -30C-4 -20 -4 -14 -2.800 -6M8 -32C9.500 -22 10 -14 9 -6M18 -38C20.500 -26 21 -18 20 -8', LENCOL[1], 1), risco('M-19 -28C-20.500 -18 -21 -12 -20.500 -6', LENCOL[4], 1.1, 0.7),
    ],
    corpo: [
      // casaca, camisa e gola alta
      forma(liso([-14.5, -56], [-15.5, -44], [-13, -30, 1], [-3, -26.5], [3, -28.5, 1], [9, -26.5], [17, -30, 1], [18.5, -44], [17, -57]), FARDA, 6), forma(liso([-4, -57, 1], [1.5, -39, 1], [7.5, -57, 1]), [ALMA[0], ALMA[1], '#cfd9dc', '#f6faf6', '#ffffff'], 3),
      risco('M1.5 -39L2 -28.500', FARDA[0], 1), ...[-37, -32.5].map((y) => forma(bola(5.4, y, 1.2), OURO, 1)), risco('M-10.500 -41C-8.500 -40 -6.500 -40 -4.800 -40.600', FARDA[4], 0.8),
      forma(liso([-2.6, -53.5, 1], [1.6, -51.6], [6, -53.5, 1], [5, -48.5, 1], [1.6, -50.3], [-1.8, -48.5, 1]), RUBI, 2),
      forma(liso([-15, -57, 1], [-9, -60, 1], [-1, -49, 1], [-7, -45, 1]), FARDA, 2.5), forma(liso([19, -57, 1], [12.5, -60, 1], [5, -49, 1], [11, -45, 1]), FARDA, 2.5),
    ],
    cabeca: [
      forma(bola(15.2, -14, 2.8, 3.8), ALMA, 2.5), risco('M15.200 -16C16.600 -15 16.600 -13 15.400 -12', ALMA[1], 0.6),
      forma(liso([-14, -24], [-14.8, -14], [-13, -5], [-7, 1.8], [2, 3.6], [10, 0.5], [14.6, -7], [15.2, -17], [13.5, -26], [0, -29]), ALMA, 7),
      // rugas e olheiras
      chapa(bola(-6.8, -14, 5.2, 5.4), '#3c7480', 0.55), chapa(bola(5.6, -14, 4.9, 5.2), '#3c7480', 0.55),
      ...olhao(-6.8, -14, 3.6, 3.8, '#ffd9a8', '#ff4a2e', -0.22), ...olhao(5.4, -14, 3.3, 3.6, '#ffd9a8', '#ff4a2e', -0.25),
      forma(liso([-13.8, -22, 1], [-8, -21.5], [-1.5, -17.2, 1], [-7, -18], [-13.5, -18.4, 1]), OSSO_FRIO, 2), forma(liso([12.8, -22, 1], [7, -21.5], [0.8, -17.2, 1], [6.3, -18], [12.5, -18.4, 1]), OSSO_FRIO, 2),
      forma(liso([-2, -14, 1], [-5.4, -8.6], [-3.6, -6.4], [0.6, -6.8], [1.6, -10]), ALMA, 2.5),
      // bigode de respeito
      forma(liso([-0.8, -6.6], [-6, -7.4], [-12, -3.8], [-17, -4.8, 1], [-13.5, 1], [-6, 1], [-0.8, -2.2, 1], [4.4, 1], [12, 1], [16.4, -5, 1], [11, -3.8], [4.8, -7.4]), OSSO_FRIO, 3.5), risco('M-4 -4.800C-7 -4 -9.500 -2 -12 -1.500M3 -4.800C6 -4 8.500 -2 11 -1.500', OSSO_FRIO[1], 0.7),
      // cartola amassada
      forma(liso([-22, -23.5], [-12, -29], [1, -30.5], [14, -29], [24, -23], [20, -20.2], [10, -23.6], [0, -24.6], [-10, -23.6], [-18, -20.4]), FARDA, 3),
      forma(liso([-12.5, -27, 1], [-14, -36], [-15.5, -47, 1], [-6, -49], [2, -47.4], [12, -49.6], [17, -47.5, 1], [15.4, -36], [14.5, -26.5, 1], [0, -29.4]), FARDA, 6),
      forma(liso([-12.8, -28.5, 1], [0, -31.4], [14.7, -28.3, 1], [15, -33, 1], [0, -36.2], [-13.4, -33.4, 1]), OURO, 2.5), risco('M9.500 -49L12.500 -44.500L9.800 -41L12 -38', FARDA[0], 1), risco('M-11.500 -45C-11 -42 -10.700 -40 -10.300 -37.500', FARDA[4], 1.2, 0.7),
    ],
    braco: [
      forma(tubo([0, 0, 4.6], [-7, 8, 4.4], [-15, 8, 3.9], [-19.5, 5, 3.9]), FARDA, 4.5), forma(tubo([-18.8, 2.4, 1.8], [-20.6, 8, 1.8]), OURO, 2),
      forma(bola(-23.8, 4, 4, 4.2), ALMA, 3.5), risco('M-27 2.500L-24 2.200M-27.300 4.700L-24.200 4.500M-26.500 6.900L-24 6.600', ALMA[1], 0.65),
    ],
    chaves: [
      forma(`${tubo([0, 0, 1.3], [-7, 3, 1.3], [-9, 9.5, 1.3], [-6, 15.5, 1.3], [0, 17.5, 1.3], [6, 15.5, 1.3], [9, 9.5, 1.3], [7, 3, 1.3], [0, 0, 1.3])}`, OURO, 2),
      ...([[-6.2, 15, 0.35, LATAO], [5.8, 15, -0.35, LATAO], [0, 17.2, 0, OURO]] as const).flatMap(([x, y, g, r]) => {
        const em = (a: number, b: number) => `${(x + a * Math.cos(g) - b * Math.sin(g)).toFixed(2)} ${(y + a * Math.sin(g) + b * Math.cos(g)).toFixed(2)}`
        return [forma(`M${em(-1.1, 2)}L${em(1.1, 2)}L${em(1.1, 11.5)}L${em(4.8, 11.5)}L${em(4.8, 14)}L${em(3, 14)}L${em(3, 15.5)}L${em(4.8, 15.5)}L${em(4.8, 18)}L${em(-1.1, 18)}Z`, r, 2), forma(bola(...(em(0, 0).split(' ').map(Number) as [number, number]), 2.7), r, 2), chapa(bola(...(em(0, 0).split(' ').map(Number) as [number, number]), 1.1), TINTA)]
      }),
    ],
    outro: [forma(tubo([0, 0, 4.2], [6.5, 7, 4], [8, 13, 3.6]), FARDA, 4), forma(tubo([5.5, 13.5, 1.5], [10.5, 13.3, 1.5]), OURO, 1.5), forma(bola(8.3, 17, 3.4), ALMA, 3)],
    lampiao: [
      risco('M0 0C-5 2 -5 5 -4 6M0 0C5 2 5 5 4 6', ACO[1], 1.1), forma('M-5.5 8.5L-3 4.6L3 4.6L5.5 8.5Z', ACO, 2), forma(liso([-4.6, 8.5, 1], [4.6, 8.5, 1], [5.4, 15], [4.4, 21, 1], [-4.4, 21, 1], [-5.4, 15]), ['#7a3414', '#d9781e', '#ffb83d', '#ffe07a', '#fffbd8'], 3),
      chapa(liso([-2.4, 20], [-2.8, 15.5], [0.3, 10, 1], [2.8, 15.5], [2.4, 20]), '#ff8a2e'), chapa(liso([-1.2, 20], [-1.4, 17], [0.2, 14, 1], [1.4, 17], [1.2, 20]), '#fffbe0'), risco('M-2.700 8.500L-3 21M2.700 8.500L3 21', ACO[0], 0.8), forma('M-5.8 21L5.8 21L5 24.4L-5 24.4Z', ACO, 2),
    ],
  }))
  const onda = { t: 0, andando: 0, queda: 0 }
  // O lençol ondula da cintura para baixo, mais solto na barra.
  const manto = new Malha(f.manto, (x, y) => {
    const solto = Math.min(1, Math.max(0, (y + 50) / 50))
    return [Math.sin(onda.t * 2.2 + y * 0.09) * 2 * solto + onda.andando * 7 * solto * solto, Math.sin(onda.t * 3.6 + x * 0.22) * 2 * solto * solto - onda.queda * 8 * solto]
  })
  const [corpo, cab, braco, chaves, outro, lampiao] = [solta(f, 'corpo', 0, 0), solta(f, 'cabeca', 1, -58), solta(f, 'braco', -9, -51), solta(f, 'chaves', -25, 6), solta(f, 'outro', 16.5, -52), solta(f, 'lampiao', 8.5, 19)]
  braco.levar(chaves, true)
  outro.levar(lampiao, true)
  return erguer([manto, outro, corpo, cab, braco], { altura: 214, raio: 46, ponta: { x: 42, y: -40 }, sombra: 46 }, (e, tudo) => {
    const { t } = e
    Object.assign(onda, { t, andando: e.andando, queda: e.queda })
    tudo.y = -4 + Math.sin(t * 1.8) * 2.2 - e.feitico * 2
    tudo.rotation = Math.sin(t * 1.2) * 0.014 - e.andando * 0.06 + e.recua * 0.05 - e.ataca * 0.09
    cab.cor.rotation = Math.sin(t * 1.5) * 0.03 - e.ataca * 0.08 + e.feitico * 0.06 + e.queda * 0.25
    cab.cor.y = -58 + Math.sin(t * 1.8 - 0.6) * 0.6
    // A cena pede menos giro de quem é alto; aqui ele levanta mesmo as chaves.
    braco.cor.rotation = Math.sin(t * 1.9) * 0.05 + e.recua * 1.5 - e.ataca * 1.1 + e.feitico * 0.9
    chaves.cor.rotation = Math.sin(t * 2.6) * 0.18 - braco.cor.rotation * 0.6 - e.ataca * 0.5
    outro.cor.rotation = Math.sin(t * 1.9 + 1) * 0.06 - e.feitico * 0.7
    lampiao.cor.rotation = Math.sin(t * 2.3) * 0.12 - outro.cor.rotation
  })
}
const OSSO_FRIO: Rampa = ['#173440', '#6f9aa2', '#bcd6d4', '#f2fbf6', '#ffffff']

