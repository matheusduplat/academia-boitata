import { ACO, AZUL, OURO, RUBI } from '../aluno/cores'
import { bola, chapa, forma, risco, tubo, type Forma, type Rampa } from '../aluno/pincel'
import { liso } from '../chefe/formas'
import { Chama, folhaDe, LINGUAS, Malha, type Membro } from '../chefe/montagem'
import { TINTA, type Figura } from '../tracos'
import { cenho, erguer, FERRO, LATAO, MADEIRA, olhao, OSSO, perninha, pisar, presa, solta, type Pose } from './base'

/** Pata de bicho em duas partes, com o joelho; a de baixo já vem presa. */
function patas(f: Parameters<typeof solta>[0], lugares: readonly (readonly [alto: string, baixo: string, x: number, y: number, joelho: number])[]) {
  return lugares.map(([alto, baixo, x, y, joelho]) => {
    const canela = solta(f, baixo, 0, joelho)
    return { alto: solta(f, alto, x, y).levar(canela, true), canela }
  })
}
/** Trote em diagonal: 0 e 1 são as de trás do desenho, 2 e 3 as da frente; as pares são traseiras. */
function trotar({ fase, andando, queda }: Pose, p: { alto: Membro; canela: Membro }[], agacha = 0) {
  p.forEach(({ alto, canela }, i) => {
    const k = fase + (i === 1 || i === 2 ? Math.PI : 0)
    alto.cor.rotation = Math.sin(k) * 0.6 * andando + (i % 2 ? 1 : -1) * (agacha * 0.35 + queda * 0.8)
    canela.cor.rotation = -Math.max(0, Math.cos(k)) * 0.7 * andando - (i % 2 ? 1 : -1) * agacha * 0.4
  })
}

const PELO: Rampa = ['#17122e', '#2a2350', '#463c7a', '#6a5da6', '#a79be0']
const PELO_FUNDO: Rampa = ['#17122e', '#211b40', '#352d60', '#4d4383', '#6a5da6']

/** Gato de Ladeira: lombo arrepiado, olho aceso e espinha de peixe na coleira. */
export function desenharGato(): Figura {
  const alta = (r: Rampa): Forma[] => [forma(tubo([0, -1, 3], [0.6, 3, 2.5], [0, 6, 2]), r, 3)]
  const baixa = (r: Rampa): Forma[] => [forma(liso([-2, -1.5], [2, -1.5], [1.9, 3], [2.4, 6, 1], [-4.2, 6, 1], [-4.4, 4], [-2, 2.8]), r, 2.5), risco('M-3.300 4.500L-3.300 5.700M-1.700 4.300L-1.700 5.700', r[0], 0.5)]
  const f = folhaDe('gato', () => ({
    cauda: [forma(tubo([0, 0, 2.4], [5, -1, 2.4], [8, -8, 2.5], [6.5, -16, 2.7], [10, -23, 2.5], [14.5, -23.5, 1.6]), PELO, 3), risco('M6.200 -5.500L10.400 -6.500M5 -11.500L9.200 -11.500M4.300 -17.500L8.500 -16.500M8 -22.500L10.400 -19.800', PELO[1], 1.5)],
    altaF: alta(PELO), altaT: alta(PELO_FUNDO), baixaF: baixa(PELO), baixaT: baixa(PELO_FUNDO),
    corpo: [
      forma(liso([-13, -14], [-11, -21], [-8, -24.5, 1], [-5.5, -24], [-3.5, -28.5, 1], [-0.5, -26], [2.5, -30, 1], [5, -26.5], [8.5, -29, 1], [10, -24.5], [14, -25, 1], [15.5, -19], [16, -13], [13, -9], [5, -11.5], [-4, -10.5], [-10, -8.5]), PELO, 6),
      risco('M-2.500 -25L-1 -18.500M3.500 -26L4.500 -19M9.500 -25L9.800 -18.500M14 -21L13.300 -16', PELO[1], 1.9), risco('M-8 -12.500C-3 -14 3 -14.500 8 -13', PELO[4], 0.9, 0.5),
    ],
    cabeca: [
      forma(liso([1, -5, 1], [5, -17, 1], [10, -5, 1]), PELO_FUNDO, 3), chapa(liso([3.5, -7, 1], [5.5, -13.5, 1], [8, -6, 1]), '#f28db5'),
      forma(liso([-10.5, -4, 1], [-9, -17, 1], [-0.5, -8, 1]), PELO, 3), chapa(liso([-8.8, -6, 1], [-7.9, -13.3, 1], [-3.4, -8, 1]), '#f6a6cc'), risco('M-10 -11L-7.800 -10.300', TINTA, 1.1),
      forma(liso([-11, -4], [-12.3, 2], [-15, 4, 1], [-11.3, 5.2], [-12.5, 8, 1], [-7, 8.3], [-1, 9.8], [5, 8.5], [10.5, 7.5, 1], [9.8, 4.5], [13, 3, 1], [10.5, 0], [8.8, -5.5], [3, -9], [-5, -9]), PELO, 6),
      risco('M-3.500 -8.500L-3 -5M0 -8.800L0 -5M3.500 -8.300L3 -5', PELO[1], 1.3),
      ...olhao(-6, -0.5, 3.8, 3.8, '#eaffb0', '#7ed63c', -0.25, true), ...olhao(4, -0.5, 3.5, 3.7, '#eaffb0', '#7ed63c', -0.3, true),
      cenho(-11, -4.8, -2.4, -3, PELO_FUNDO, 1.3), cenho(8.8, -4.7, 1, -3, PELO_FUNDO, 1.3),
      // focinho
      forma(liso([-5, 4], [-1, 3], [3, 4], [3.5, 6.6], [-1, 8], [-5.7, 6.6]), ['#463c7a', '#6a5da6', '#a79be0', '#d5cdf6', '#ffffff'], 2, true), chapa('M-2.500 3.100L.7 3.100L-.9 4.900Z', '#ff86a8'), risco('M-.9 4.700L-.9 5.800M-4.300 5.600C-3.500 7 -1.800 7 -.9 5.800C0 7 1.700 7 2.500 5.600', TINTA, 0.75), presa(-3.1, 6.4, 2.4, 0.7), presa(1.3, 6.4, 2.4, 0.7),
      risco('M-6.500 4.500L-16.500 2.500M-6.500 5.700L-16.500 6.500M4.500 4.500L14.500 2M4.500 5.700L14 6.200', '#efeaff', 0.5, 0.85),
    ],
    coleira: [forma(liso([-6.5, -2, 1], [0, 0.2], [6.5, -2.5, 1], [6.8, 0.8, 1], [0, 3.4], [-6.3, 1, 1]), RUBI, 2), forma(bola(-2.5, 3.7, 1.3), OSSO, 1), risco('M-2.500 5L-2.500 10.500M-4.700 6.600L-.3 6.600M-4.300 8.600L-.7 8.600', OSSO[3], 0.9), forma('M-2.500 10L-4.700 12.700L-.3 12.700Z', OSSO, 1)],
  }))
  const [cauda, corpo, cab, coleira] = [solta(f, 'cauda', 14, -18), solta(f, 'corpo', 0, 0), solta(f, 'cabeca', -12, -25), solta(f, 'coleira', -9, -16.5)]
  const p = patas(f, [['altaT', 'baixaT', 8, -12, 6], ['altaT', 'baixaT', -11.5, -12, 6], ['altaF', 'baixaF', 12.5, -12, 6], ['altaF', 'baixaF', -6.5, -12, 6]])
  return erguer([cauda, p[0]!.alto, p[1]!.alto, corpo, p[2]!.alto, p[3]!.alto, coleira, cab], { altura: 84, raio: 34, ponta: { x: -38, y: -48 }, sombra: 34 }, (e, tudo) => {
    const { t } = e
    const pulo = -Math.abs(Math.sin(e.fase)) * 2 * e.andando
    trotar(e, p, e.recua)
    corpo.cor.y = pulo + Math.sin(t * 2.4) * 0.3 + e.recua * 2.5
    cab.cor.position.set(-12 - e.ataca * 5 + e.recua * 3, -25 + pulo + Math.sin(t * 2.4 + 0.7) * 0.5 + e.recua * 5 + e.ataca * 2)
    cab.cor.rotation = Math.sin(t * 1.7) * 0.05 - e.ataca * 0.15 + e.feitico * 0.15
    coleira.cor.position.set(-9 - e.ataca * 3 + e.recua * 2, -16.5 + pulo + e.recua * 3.5)
    coleira.cor.rotation = Math.sin(t * 2.4) * 0.05
    cauda.cor.y = -18 + corpo.cor.y
    cauda.cor.rotation = Math.sin(t * 2.2) * 0.2 + e.andando * 0.3 - e.recua * 0.35 + e.ataca * 0.4 + e.queda * 0.8
    tudo.rotation = Math.sin(e.fase) * 0.06 * e.andando - e.ataca * 0.05
  })
}

/** Lampião Errante: cansou do poste e saiu andando com a própria corrente. */
export function desenharLampiao(): Figura {
  const f = folhaDe('lampiao', () => ({
    pernaT: perninha(FERRO, FERRO, 11, 2), pernaF: perninha(FERRO, FERRO, 11, 2.2),
    dentro: [forma(liso([-12.5, -42, 1], [12.5, -42, 1], [9, -17, 1], [-9, -17, 1]), ['#3a1420', '#5a2016', '#8a3a18', '#b8561c', '#e88a2e'], 6), chapa(bola(0, -26, 8, 9), '#ffb43a', 0.45)],
    rosto: [
      ...olhao(-4.2, 0, 2.5, 3, '#ffffff', '#c9301c', -0.25), ...olhao(3.4, 0, 2.3, 2.9, '#ffffff', '#c9301c', -0.28), risco('M-7.700 -4.800L-2 -2.600M6.600 -4.600L1.200 -2.600', '#5a1014', 1.5),
      chapa(liso([-4.6, 5.8, 1], [-0.4, 4.4], [3.8, 5.8, 1], [2.4, 8.6], [-0.4, 9.2], [-3.2, 8.6]), '#5a1014'), presa(-2.6, 5.5, 1.8, 0.7), presa(1.9, 5.5, 1.8, 0.7),
    ],
    corpo: [
      // vidro, com brilho de canto
      chapa('M-11 -41L-5.500 -41L-8.500 -19L-8.800 -19Z', '#fff3d0', 0.28), chapa('M6 -41L8 -41L5.500 -19L4.500 -19Z', '#fff3d0', 0.2),
      forma(liso([-14, -42.5, 1], [-11.5, -42.5, 1], [-8, -16.5, 1], [-10.3, -16.5, 1]), FERRO, 2), forma(liso([14, -42.5, 1], [11.5, -42.5, 1], [8, -16.5, 1], [10.3, -16.5, 1]), FERRO, 2), forma(liso([-0.8, -42, 1], [0.8, -42, 1], [0.6, -37, 1], [-0.6, -37, 1]), FERRO, 1),
      // base
      forma(liso([-11.5, -17.5, 1], [11.5, -17.5, 1], [9.3, -13.5], [7.5, -9.5, 1], [-7.5, -9.5, 1], [-9.3, -13.5]), FERRO, 4), risco('M-9.500 -14.500L9.500 -14.500', LATAO[3], 1.1),
      // telhado, voluta e argola
      forma(liso([-17.5, -41, 1], [-12, -46], [-6.5, -52, 1], [6.5, -52, 1], [12, -46], [17.5, -41, 1], [0, -40]), FERRO, 6), risco('M-14.500 -42.300C-5 -41.200 5 -41.200 14.500 -42.300', LATAO[3], 1.1), risco('M-9 -47L-6 -50.500', FERRO[4], 1.1, 0.8),
      ...[-15.8, 15.8].map((x) => forma(bola(x, -43.6, 1.9), LATAO, 1.5)),
      forma(liso([-5, -52, 1], [5, -52, 1], [3.8, -55.5, 1], [-3.8, -55.5, 1]), LATAO, 2), forma(tubo([-2.6, -56, 1.1], [-4, -60, 1.1], [0, -63.6, 1.1], [4, -60, 1.1], [2.6, -56, 1.1]), FERRO, 1.5),
      // teia esquecida no canto
      risco('M8 -40L12 -34M10.500 -40.500L10 -35.500M8.800 -38.500C9.800 -38 10.800 -37.800 11.300 -38.200', '#e8eef0', 0.4, 0.6),
    ],
    braco: [
      forma(bola(0, 0, 2.3), FERRO, 2),
      ...([[-4, 1.5, 0], [-7.5, 3.2, 1], [-11, 4.2, 0], [-14.500, 4.2, 1]] as const).map(([x, y, i]) => i ? forma(bola(x, y, 2.6, 1.2), ACO, 1.2) : forma(`${bola(x, y, 2.9, 2.3)}`, ACO, 1.5)), ...([[-4, 1.5], [-11, 4.2]] as const).map(([x, y]) => chapa(bola(x, y, 1.4, 0.9), TINTA)),
    ],
    bola: [
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4 + 0.2; const [c, s] = [Math.cos(a), Math.sin(a)]; return forma(`M${c * 4.5 - s * 1.7} ${s * 4.5 + c * 1.7}L${c * 9} ${s * 9}L${c * 4.5 + s * 1.7} ${s * 4.5 - c * 1.7}Z`.replace(/\d+\.\d{3,}/g, (v) => Number(v).toFixed(2)), OSSO, 1.2) }),
      forma(bola(0, 0, 5.6), FERRO, 5), chapa(bola(-2, -2.2, 1.5, 1.1), '#e6f0f4', 0.8),
    ],
    ...LINGUAS,
  }))
  const [pT, pF, dentro, rosto, corpo, braco, ferro] = [solta(f, 'pernaT', 4.5, -11), solta(f, 'pernaF', -4.5, -11), solta(f, 'dentro', 0, 0), solta(f, 'rosto', 0, -27), solta(f, 'corpo', 0, 0), solta(f, 'braco', -11, -30), solta(f, 'bola', -19.5, 5.5)]
  braco.levar(ferro)
  const chamas = [new Chama(f, -3.5, -19, 15, -0.2, 1), new Chama(f, 4, -19, 14, 0.2, 2), new Chama(f, 0, -18.5, 23, 0, 4)]
  return erguer([pT, pF, dentro, ...chamas, rosto, corpo, braco], { altura: 120, raio: 31, ponta: { x: 0, y: -52 }, sombra: 28 }, (e, tudo) => {
    const { t } = e
    const y = pisar(e, pT, pF)
    const forca = (1 + e.feitico * 0.3 + e.ataca * 0.15 - e.recua * 0.2) * (1 - e.queda)
    dentro.cor.y = corpo.cor.y = y
    for (const c of chamas) { c.cor.y = c.y + y; c.arder(t, forca) }
    rosto.cor.position.set(Math.sin(t * 1.3) * 0.5 - e.ataca, -26.5 + y + Math.sin(t * 3.1) * 0.5)
    rosto.cor.visible = e.queda < 0.6
    braco.cor.y = -30 + y
    braco.cor.rotation = Math.sin(t * 1.8) * 0.12 - 0.25 + e.recua * 1.7 - e.ataca * 0.9 + e.feitico * 0.8
    ferro.cor.rotation = Math.sin(t * 1.8 + 1) * 0.3 - e.ataca
    tudo.rotation = Math.sin(t * 1.4) * 0.025 + Math.sin(e.fase) * 0.07 * e.andando - e.ataca * 0.04
  })
}

const NOITE: Rampa = ['#0c0a1e', '#1b1838', '#2d2856', '#474080', '#8078c8']
const NOITE_FUNDO: Rampa = ['#0c0a1e', '#141129', '#211d42', '#332d60', '#474080']
const AURA: Rampa = ['#1c1250', '#3c2490', '#5f3cc8', '#8d66f0', '#cdb6ff']

/** Cão da Meia-Noite: perdeu a própria sombra, e agora ela sai dele em fumaça. */
export function desenharCao(): Figura {
  const alta = (r: Rampa): Forma[] => [forma(liso([-4, -4], [4, -4], [4.2, 2], [2.6, 7], [2, 9.5], [-2, 9.5], [-3, 5]), r, 4)]
  const baixa = (r: Rampa): Forma[] => [forma(liso([-2.3, -1.5], [2.3, -1.5], [2, 4], [2.8, 8, 1], [-5, 8, 1], [-5.2, 5.6], [-2.2, 4]), r, 3), ...[-4.400, -2.200].map((x) => forma(`M${x - 0.7} 6.5L${x - 1.3} 8.6L${x + 0.9} 8.3Z`, OSSO, 0.8))]
  const f = folhaDe('cao', () => ({
    fumaca: [
      forma(liso([-14, 4, 1], [-15, -6], [-11, -14, 1], [-7, -7], [-5, -12], [-1, -22, 1], [1.5, -10], [5, -12], [10, -20, 1], [10.5, -8], [14, -8], [19, -13, 1], [18, -3], [14, 5, 1]), AURA, 5), chapa(liso([-10, 3], [-10, -4], [-7.5, -7, 1], [-4, -3], [-1, -12, 1], [2, -4], [7.5, -11, 1], [8, -3], [14, -6, 1], [12, 3]), '#b794ff', 0.55),
    ],
    cauda: [forma(liso([-2, 1], [4, 2.5], [11, 0], [16, -7], [16.5, -15], [14, -23, 1], [11.5, -15], [8, -8], [3, -5], [-2, -4]), AURA, 4), chapa(liso([3, 0], [9, -2], [13, -8], [14.2, -16, 1], [10.8, -9], [6, -3.5]), '#cdb6ff', 0.55)],
    altaF: alta(NOITE), altaT: alta(NOITE_FUNDO), baixaF: baixa(NOITE), baixaT: baixa(NOITE_FUNDO),
    corpo: [
      forma(liso([-17, -30], [-10, -33], [0, -30.5], [9, -30], [17, -28], [20, -21], [17, -13.5], [10, -15], [3, -16.5], [-5, -13], [-12, -11.5], [-18, -17], [-20, -25]), NOITE, 7),
      // costelas e espádua
      risco('M-2 -25.500C-.5 -22.500 -1 -19 -3 -17M3 -25.500C4.500 -22.800 4 -20 2.300 -18M8 -25C9.300 -22.800 9 -20.500 7.500 -18.500', NOITE[1], 1), risco('M-14 -27C-9 -28 -6 -24 -7.500 -18', NOITE[1], 1.1), risco('M-10 -31C-4 -31 6 -28.500 14 -26.500', NOITE[4], 1, 0.6),
      // peito arrepiado
      forma(liso([-19, -28, 1], [-22.5, -22, 1], [-19.5, -21.5], [-21.5, -15.5, 1], [-17, -16.5], [-16, -10.5, 1], [-12, -15], [-11, -24, 1]), NOITE_FUNDO, 3),
    ],
    queixo: [forma(liso([4, -3, 1], [2, 3], [-6, 4.8], [-14, 2.8], [-17, -0.5, 1], [-8, -1]), NOITE_FUNDO, 3), chapa(liso([-14.5, -0.5, 1], [-7, 2], [0, 0, 1], [-3, -2.5], [-12, -2.5]), '#7a1838'), chapa(liso([-12, 0, 1], [-7, -1], [-2, 0, 1], [-7, 1.8]), '#ff7a96'), presa(-13, 0, -3.4, 0.9), presa(-9, 0.8, -2.5, 0.8), presa(-5, 0.8, -2.3, 0.8)],
    cabeca: [
      forma(liso([2, -6, 1], [5, -13], [10, -20.5, 1], [11, -11], [10, -3, 1]), NOITE_FUNDO, 3),
      forma(liso([11.5, 5], [12, -3], [7, -9], [0, -10.5], [-6, -7.5], [-10, -3.5], [-18, -2], [-23, -0.5], [-23.5, 2.6], [-20, 4.5], [-12, 4.8], [-4, 6.5], [4, 9]), NOITE, 6),
      forma(liso([-4, -8, 1], [-3, -15], [0.5, -23, 1], [4, -14], [5, -7, 1]), NOITE, 3), chapa(liso([-1.5, -9.5, 1], [-0.8, -14], [0.8, -18.5, 1], [2.6, -13], [3, -9, 1]), '#6a4ac0'),
      risco('M-21.500 3.600C-14 4.800 -8 4 -3 1.500', NOITE[0], 1), risco('M-15 -1.500C-13.500 -.5 -13.500 .8 -14 2M-12 -2.200C-10.500 -1 -10.500 .5 -11 1.800', NOITE[1], 0.8),
      chapa(bola(-22.4, -0.3, 2.1, 1.6), TINTA), chapa(bola(-23, -0.9, 0.6, 0.4), '#b8b0e0'),
      chapa(bola(-3.4, -2.5, 4.6, 4), '#a01838', 0.5), ...olhao(-3.4, -2.8, 3, 2.9, '#ffd0c0', '#ff3a4a', -0.25, true), forma(liso([-9, -5, 1], [-4, -7.5], [2, -5.5, 1], [-3, -4.7]), NOITE_FUNDO, 2),
      presa(-20, 3.6, 4.4, 1), presa(-15.5, 4.2, 3, 0.8), presa(-11, 4.2, 3.2, 0.9), risco('M4 1C6 3 7 5 6.500 7.500', NOITE[1], 0.9),
    ],
    coleira: [forma(tubo([-8, -2, 1.9], [-2, 4.5, 2], [6, 4.5, 2]), FERRO, 2), ...[[-5.5, 1.2], [-1.5, 4.8], [3, 5]].map(([x, y]) => forma(`M${x! - 1.3} ${y! + 0.6}L${x! - 0.8} ${y! + 4.2}L${x! + 1.3} ${y! + 1}Z`, OSSO, 1))],
  }))
  const fumaca = new Malha(f.fumaca, (x, y) => { const k = Math.min(1, Math.max(0, -y / 20)); return [Math.sin(relogio.t * 3 + y * 0.2) * 2.4 * k + relogio.vento * 7 * k + 4, Math.sin(relogio.t * 4.2 + x * 0.35) * 2 * k - relogio.forca * 5 * k - 27] })
  const relogio = { t: 0, vento: 0, forca: 0 }
  const [cauda, corpo, coleira, queixo, cab] = [solta(f, 'cauda', 17, -25), solta(f, 'corpo', 0, 0), solta(f, 'coleira', -13, -27), solta(f, 'queixo', -18, -28), solta(f, 'cabeca', -17, -34)]
  const p = patas(f, [['altaT', 'baixaT', 10, -17.5, 9.5], ['altaT', 'baixaT', -14, -17.5, 9.5], ['altaF', 'baixaF', 16, -17.5, 9.5], ['altaF', 'baixaF', -8.5, -17.5, 9.5]])
  return erguer([fumaca, cauda, p[0]!.alto, p[1]!.alto, corpo, p[2]!.alto, p[3]!.alto, coleira, queixo, cab], { altura: 102, raio: 40, ponta: { x: -62, y: -56 }, sombra: 0 }, (e, tudo) => {
    const { t } = e
    const pulo = -Math.abs(Math.sin(e.fase)) * 2.4 * e.andando
    Object.assign(relogio, { t, vento: e.andando + e.ataca * 0.5, forca: e.feitico + e.recua * 0.5 - e.queda * 3 })
    trotar(e, p, e.recua * 0.9)
    const y = pulo + Math.sin(t * 2) * 0.35 + e.recua * 2
    corpo.cor.y = y
    const [cx, cy] = [-17 - e.ataca * 5 + e.recua * 3, -34 + y + Math.sin(t * 2 + 0.6) * 0.5 + e.recua * 2 + e.queda * 12]
    cab.cor.position.set(cx, cy)
    cab.cor.rotation = Math.sin(t * 1.4) * 0.03 + e.recua * 0.16 + e.feitico * 0.35
    // A boca abre na ameaça e fecha na mordida.
    queixo.cor.position.set(cx - 1, cy + 6)
    queixo.cor.rotation = cab.cor.rotation - 0.1 - Math.abs(Math.sin(t * 1.4)) * 0.05 - e.recua * 0.5 - e.feitico * 0.45 + e.ataca * 0.12
    coleira.cor.position.set(-13 - e.ataca * 3 + e.recua * 2, -27 + y)
    cauda.cor.y = -25 + y
    cauda.cor.rotation = Math.sin(t * 2.6) * 0.16 + e.andando * 0.3 - e.recua * 0.2 + e.queda * 0.7
    tudo.rotation = Math.sin(e.fase) * 0.05 * e.andando
  })
}

const PEDRA: Rampa = ['#23222f', '#484a5c', '#73778a', '#a5abb8', '#dde2e6']
const PEDRA_FUNDO: Rampa = ['#23222f', '#3a3c4c', '#5c6072', '#838999', '#a5abb8']
const BASALTO: Rampa = ['#12121c', '#22232f', '#343746', '#4d5263', '#7c8294']
const CALCARIO: Rampa = ['#484a5c', '#8a8a96', '#c4c2c0', '#efece2', '#ffffff']
const MUSGO: Rampa = ['#1c3318', '#33591f', '#55852c', '#86b83f', '#c6e66e']

/** Golem de Calçada: pedra portuguesa que se levantou do chão com desenho e tudo. */
export function desenharPedra(): Figura {
  const bloco = (r: Rampa, x: number, y: number, w: number, h: number) => forma(liso([x - w, y - h * 0.5, 1], [x - w * 0.55, y - h, 1], [x + w * 0.6, y - h * 0.94, 1], [x + w, y - h * 0.35, 1], [x + w * 0.92, y + h * 0.6, 1], [x + w * 0.45, y + h, 1], [x - w * 0.6, y + h * 0.95, 1], [x - w * 0.96, y + h * 0.45, 1]), r, 5)
  const f = folhaDe('pedra', () => ({
    pernaT: [bloco(PEDRA_FUNDO, 0, 5.5, 6.8, 6.7), risco('M-3 2L0 4.500L-1 7', PEDRA[1], 0.9)], pernaF: [bloco(PEDRA, 0, 5.5, 7.2, 6.7), risco('M2 1L0 4L2.500 6.500', PEDRA[1], 0.9), forma(liso([-6.5, 2, 1], [-3, 0.5], [-1, 3], [-3, 5, 1], [-5, 4]), MUSGO, 1.5)],
    tronco: [
      forma(liso([-19, -40, 1], [-11, -45.5, 1], [12, -45, 1], [20, -39, 1], [19.5, -25, 1], [13.5, -11, 1], [2, -8.5, 1], [-12, -10, 1], [-18.5, -23, 1]), PEDRA, 8),
      // o pedaço de passeio que veio junto, com a onda preta
      forma(liso([-13, -35, 1], [12, -35.5, 1], [13.5, -25], [9.5, -13.5, 1], [-9, -13, 1], [-13.5, -24]), CALCARIO, 3),
      chapa('M-13.200 -29C-9 -34 -5 -34 -1 -29.500C3 -25 7 -25 13 -30L13.400 -25.500C8 -20.500 3 -20.500 -1 -25C-5 -29.500 -9 -29.500 -13.400 -24.500Z', BASALTO[2]),
      chapa('M-12.300 -19.500C-8.500 -24 -5 -24 -1 -19.800C3 -15.500 7 -15.500 11.900 -19.500L10.400 -15C7 -12.600 3 -13 0 -16C-4 -20 -7.500 -20 -10.800 -16Z', BASALTO[2]),
      risco('M-13 -32L12.500 -32.500M-13.300 -28L13 -28.500M-13.300 -24L13 -24.500M-12.500 -20L12 -20.500M-10.500 -16.300L10.500 -16.800M-9 -35L-9.300 -32M-4.500 -35L-4.300 -32M0 -35L.3 -32.200M5 -35L4.700 -32.300M9 -35.200L9.300 -32.400M-11 -32L-10.800 -28M-6.500 -32L-6.800 -28.100M-2 -32.200L-1.700 -28.200M2.500 -32.300L2.200 -28.300M7 -32.300L7.300 -28.400M-9 -28L-8.700 -24M-4.300 -28L-4.600 -24.200M.3 -28.200L0 -24.300M5 -28.300L5.300 -24.300M9.500 -28.400L9.200 -24.400M-11 -24L-10.700 -20M-6.500 -24L-6.800 -20.100M-2 -24.200L-1.700 -20.200M2.700 -24.300L2.400 -20.300M7.300 -24.300L7 -20.400M-8.800 -20L-8.500 -16.400M-4.300 -20.100L-4.600 -16.500M.4 -20.200L.1 -16.600M5 -20.300L5.300 -16.700M-6 -16.400L-6 -13.200M-1.500 -16.500L-1.200 -13.300M3.500 -16.600L3.200 -13.400M7.500 -16.700L7.600 -13.600', PEDRA[2], 0.6, 0.75),
      risco('M-17 -34L-13.500 -31.500L-14.500 -27M17.500 -33L15 -30M11.500 -14L8.500 -12.500', PEDRA[1], 1),
      // musgo nos ombros
      forma(liso([-18.5, -41.5, 1], [-11, -47.5], [0, -46.5], [12, -47.5], [19.5, -41, 1], [16, -36.5, 1], [13, -40.5], [9, -36.5, 1], [5, -41], [-1, -38, 1], [-5, -41.5], [-10, -36.8, 1], [-13, -40.5], [-17, -36.5, 1]), MUSGO, 3), chapa(bola(-8, -43.6, 0.9), '#ffd9e6'), chapa(bola(11, -43.3, 0.8), '#ffe48a'),
    ],
    cabeca: [
      forma(liso([-11, -13, 1], [-7, -18, 1], [5, -18.500, 1], [11.5, -13.5, 1], [12, -3, 1], [7.5, 1.8, 1], [-7.5, 1.8, 1], [-12, -3.5, 1]), PEDRA, 6),
      forma(liso([-12.3, -12.5, 1], [-3, -10.3, 1], [0, -8.5, 1], [3.5, -10.300, 1], [12, -12.8, 1], [11.4, -9.6, 1], [4, -6.800, 1], [0, -5.6, 1], [-4, -6.8, 1], [-12, -9.2, 1]), PEDRA_FUNDO, 2.5),
      ...olhao(-5.6, -5.2, 2.9, 2.3, '#fff0b0', '#ffa62e', -0.25), ...olhao(5, -5.2, 2.7, 2.2, '#fff0b0', '#ffa62e', -0.28), forma(liso([-10, -8.3, 1], [-2.4, -6.3, 1], [-2.5, -7.8, 1], [-9.5, -10.3, 1]), PEDRA_FUNDO, 1), forma(liso([9.6, -8.3, 1], [1.8, -6.3, 1], [2, -7.8, 1], [9.2, -10.3, 1]), PEDRA_FUNDO, 1),
      risco('M-6.500 -.8L-3.500 -1.800L-1 -.6L2 -1.700L5.500 -.7', PEDRA[0], 1.2), risco('M7.500 -17L6 -14L8.500 -12.800', PEDRA[1], 0.9),
    ],
    broto: [risco('M0 0C.5 -3 0 -5 1.500 -7.500', MUSGO[1], 2), risco('M0 0C.5 -3 0 -5 1.500 -7.500', MUSGO[3], 1), forma(liso([0.5, -3.5, 1], [3, -6], [6.5, -5.5, 1], [4, -3]), MUSGO, 1.5), ...[0, 1, 2, 3, 4].map((i) => forma(bola(1.6 + Math.cos(i * 1.257) * 2, -9.4 + Math.sin(i * 1.257) * 2, 1.5), ['#5a1a40', '#b0406e', '#e86a9a', '#ff9cc0', '#ffe0ea'], 1.2)), chapa(bola(1.6, -9.4, 1.2), '#ffd35c')],
    bracoT: [bloco(PEDRA_FUNDO, 0.5, 6, 5.5, 7), bloco(PEDRA_FUNDO, 2.5, 20, 7.5, 8.2), risco('M1 17L3.500 19.500L2 22', PEDRA[1], 0.9)],
    braco: [bloco(PEDRA, -0.5, 6, 6, 7.3), risco('M-3 3L-1 5.500L-2.500 8', PEDRA[1], 0.9)],
    punho: [bloco(PEDRA, -2, 7, 9.6, 9.2), risco('M-10.500 6.500L-4 7M-10 10.500L-4.500 10.800M-9.800 2.800L-4.500 3.200', PEDRA[1], 1), forma(liso([-3, -2.2, 1], [3, -1.8, 1], [6, 2, 1], [3, 2.5], [1, 5, 1], [-1, 1.5]), MUSGO, 2)],
  }))
  const [pT, pF, tronco, cab, broto, bracoT, braco, punho] = [solta(f, 'pernaT', 9.5, -12.5), solta(f, 'pernaF', -8.5, -12.5), solta(f, 'tronco', 0, 0), solta(f, 'cabeca', -3, -45), solta(f, 'broto', 3, -17.5), solta(f, 'bracoT', 20.5, -37), solta(f, 'braco', -19, -37), solta(f, 'punho', -2, 12)]
  cab.levar(broto, true)
  braco.levar(punho, true)
  return erguer([bracoT, pT, pF, tronco, cab, braco], { altura: 124, raio: 49, ponta: { x: -52, y: -40 }, sombra: 52 }, (e, tudo) => {
    const { t } = e
    const y = pisar(e, pT, pF, 0.4) * 1.4 + Math.sin(t * 1.5) * 0.4
    tronco.cor.y = y
    cab.cor.position.set(-3 - e.ataca * 2, -45 + y + Math.sin(t * 1.5 - 0.5) * 0.5 + e.queda * 6)
    cab.cor.rotation = Math.sin(t * 1.1) * 0.03 - e.ataca * 0.08
    broto.cor.rotation = Math.sin(t * 2.7) * 0.18 - e.andando * 0.2
    bracoT.cor.position.set(20.5, -37 + y)
    bracoT.cor.rotation = Math.sin(t * 1.5) * 0.04 + Math.sin(e.fase) * 0.3 * e.andando - e.ataca * 0.3 - e.feitico * 0.5
    braco.cor.position.set(-19, -37 + y)
    // Ergue o punho acima da cabeça e desce com ele.
    braco.cor.rotation = -Math.sin(t * 1.5) * 0.04 - Math.sin(e.fase) * 0.3 * e.andando + e.recua * 1.7 + e.ataca * 0.55 + e.feitico * 0.9
    punho.cor.rotation = e.recua * 0.4 - e.ataca * 0.2
    tudo.rotation = Math.sin(e.fase) * 0.05 * e.andando + e.recua * 0.06 - e.ataca * 0.08
  })
}

const AMARELO: Rampa = ['#4a2418', '#9a5a1e', '#d9932c', '#ffc84e', '#ffeea0']
const VERMELHO: Rampa = RUBI
const JANELA: Rampa = ['#1a3a50', '#3d8aa8', '#7fd0e0', '#c4f6f6', '#ffffff']

/** Bonde Fantasma: ainda faz a última viagem, com os passageiros dentro. */
export function desenharBonde(): Figura {
  const f = folhaDe('bonde', () => ({
    roda: [forma(bola(0, 0, 6.2), FERRO, 4), chapa(bola(0, 0, 4), TINTA), risco('M-4 0L4 0M0 -4L0 4M-2.800 -2.800L2.800 2.800M-2.800 2.800L2.800 -2.800', ACO[2], 0.9), forma(bola(0, 0, 1.7), OURO, 1.5)],
    corpo: [
      // estribo e chassi
      forma(liso([-37, -13, 1], [40, -13, 1], [39, -8, 1], [-36, -8, 1]), MADEIRA, 3),
      forma(liso([-37, -58, 1], [40, -57, 1], [41, -35], [40, -11.5, 1], [-37.5, -11.5, 1], [-39, -35]), AMARELO, 7),
      forma(liso([-38.6, -30.5, 1], [40.8, -30, 1], [40.8, -25.5, 1], [-38.5, -26, 1]), VERMELHO, 2.5), risco('M-15 -22L37 -21.800L37 -15L-15 -15.200Z', AMARELO[1], 0.9), risco('M-15 -23L37 -22.800', AMARELO[4], 0.7, 0.7),
      // dianteira escura: a cara
      forma(liso([-38, -57.5, 1], [-17.5, -57.5, 1], [-17, -32, 1], [-39, -32, 1]), ['#150f24', '#1d1832', '#2a2448', '#3a3260', '#5f549a'], 4),
      // janelas com quem ficou
      ...[-6.5, 11, 28.5].flatMap((x, i) => [
        forma(liso([x - 6.8, -54, 1], [x + 6.8, -54, 1], [x + 6.8, -34.5, 1], [x - 6.8, -34.5, 1]), JANELA, 2.5),
        chapa(liso([x - 4.6, -34.7, 1], [x - 4.2, -40], [x - 1.8, -42], [x - 3.4, -46], [x, -49.3 - i % 2], [x + 3.4, -46], [x + 1.8, -42], [x + 4.2, -40], [x + 4.6, -34.7, 1]), '#3d7f9c', 0.75),
        chapa(bola(x - 1.6, -45.6, 0.9, 1.1), '#f4ffff'), chapa(bola(x + 1, -45.6, 0.9, 1.1), '#f4ffff'), chapa(`M${x - 6} -53.300L${x - 2} -53.300L${x - 6} -46Z`, '#ffffff', 0.6),
      ]),
      ...olhao(-33, -45, 4, 4.8, '#e0ffff', '#35c6e8', -0.28), ...olhao(-23, -45, 3.6, 4.6, '#e0ffff', '#35c6e8', -0.3), cenho(-38.5, -52.5, -29, -49.5, OURO, 1.5), cenho(-17.8, -52.5, -26, -49.5, OURO, 1.5),
      // farol no nariz e número da linha
      forma(bola(-32, -20, 4.6), OURO, 3), chapa(bola(-32.4, -20, 3), '#fffbd8'), chapa(bola(-33.4, -21, 1), '#ffffff'), forma(liso([-26, -24.5, 1], [-18, -24.5, 1], [-18, -15.5, 1], [-26, -15.5, 1]), OSSO, 1.5), risco('M-23.800 -22L-23.800 -18M-20.300 -22.300C-21.800 -22.300 -21.800 -17.700 -20.300 -17.700C-19 -17.700 -19 -22.300 -20.300 -22.300', TINTA, 0.8),
      // ferrugem e risco da última batida
      risco('M30 -19L35 -17.500M31.500 -20.300L34 -19.500', AMARELO[1], 0.7),
    ],
    teto: [
      forma(liso([-42, -57, 1], [-39, -62.5], [-24, -66], [2, -67.5], [28, -65.5], [43, -61.5], [45, -56.5, 1], [0, -58.5]), MADEIRA, 5), risco('M-38 -60.500C-20 -64 20 -64 41 -60', MADEIRA[1], 1), risco('M-35 -62.800C-18 -65.800 4 -66 20 -64.800', MADEIRA[4], 0.8, 0.6),
      forma(liso([-34.5, -64.5, 1], [-33, -71], [-28.5, -73.5], [-24, -71], [-22.5, -66, 1]), OURO, 3), forma(bola(-28.5, -74.6, 1.4), OURO, 1),
    ],
    boca: [
      forma(liso([-38, -14.5, 1], [-17, -14.5, 1], [-20, -5], [-22, -1, 1], [-47, -1, 1], [-43, -8]), FERRO, 4), risco('M-44.500 -3.500L-21.500 -3.500', FERRO[1], 0.9), ...[-39, -34, -29, -24].map((x) => presa(x, -13, 7.6, 2)), risco('M-38 -14L-17 -14', OURO[3], 1.4),
    ],
    lanca: [forma(tubo([0, 0, 1.5], [12, -15, 1.1]), FERRO, 2), forma(tubo([9.5, -18, 1.3], [15.5, -13.5, 1.3]), LATAO, 1.5)],
    raio1: [risco('M0 0L-3 -4L1 -5L-2 -10M0 0L5 -2L4 -5.500L9 -7M0 0L4 3L7 1.500L10 5', AZUL[3], 2.2), risco('M0 0L-3 -4L1 -5L-2 -10M0 0L5 -2L4 -5.500L9 -7M0 0L4 3L7 1.500L10 5', '#e8ffff', 1)],
    raio2: [risco('M0 0L-5 -2L-4 -6L-8 -7M0 0L2 -5L5 -5L5 -11M0 0L3 4L0 6L3 9', AZUL[3], 2.2), risco('M0 0L-5 -2L-4 -6L-8 -7M0 0L2 -5L5 -5L5 -11M0 0L3 4L0 6L3 9', '#e8ffff', 1)],
  }))
  const rodas = [-22, 4, 27].map((x) => solta(f, 'roda', x, -6.2))
  const [corpo, teto, boca, lanca, raio1, raio2] = [solta(f, 'corpo', 0, 0), solta(f, 'teto', 0, 0), solta(f, 'boca', 0, 0), solta(f, 'lanca', 22, -65), solta(f, 'raio1', 13, -16.5), solta(f, 'raio2', 13, -16.5)]
  lanca.levar(raio1).levar(raio2)
  return erguer([lanca, ...rodas, corpo, teto, boca], { altura: 155, raio: 82, ponta: { x: -72, y: -78 }, sombra: 88 }, (e, tudo) => {
    const { t } = e
    const treme = Math.sin(t * 17) * 0.18 + Math.sin(e.fase * 2) * 0.8 * e.andando
    corpo.cor.y = treme
    teto.cor.y = treme * 1.5 - e.recua * 1.5 + e.queda * 4
    teto.cor.rotation = Math.sin(t * 2.2) * 0.006 + e.ataca * 0.02
    // O limpa-trilhos é a boca: abre antes do atropelo.
    boca.cor.y = treme + Math.abs(Math.sin(t * 1.8)) * 0.7 - e.recua * 1.5
    boca.cor.scale.set(1, 1 - e.recua * 0.12 + e.ataca * 0.1)
    for (const r of rodas) r.cor.rotation = -e.fase * 1.2 - e.ataca * 2 + e.recua
    lanca.cor.y = -65 + treme
    lanca.cor.rotation = Math.sin(t * 1.9) * 0.04 + e.andando * 0.12 + e.queda * 0.9
    const faisca = Math.floor(t * 11)
    const acende = (e.feitico > 0.05 || Math.sin(t * 1.3) > -0.3) && e.queda < 0.3
    raio1.cor.visible = acende && faisca % 2 === 0
    raio2.cor.visible = acende && faisca % 2 === 1
    for (const r of [raio1, raio2]) r.cor.scale.set(0.8 + (faisca % 3) * 0.14 + e.feitico * 0.7)
    tudo.rotation = Math.sin(t * 2.1) * 0.005 + e.recua * 0.05 - e.ataca * 0.05
  })
}

