import { Container } from 'pixi.js'
import { ACO, FOGO, OURO } from '../aluno/cores'
import { bola, chapa, forma, risco, type Forma, type Rampa } from '../aluno/pincel'
import { montar, sombra, type Figura } from '../tracos'
import { liso } from './formas'
import { Chama, folhaDe, juntar, LINGUAS, Malha, Membro, momento, Soltas, suave } from './montagem'

const PELO: Rampa = ['#1a0a18', '#34152a', '#54223a', '#7d3440', '#b85c4a']
const PELO_FUNDO: Rampa = ['#1a0a18', '#26101f', '#3a182c', '#562536', '#7d3440']
const MANTA: Rampa = ['#3a0a24', '#7a1230', '#a81c34', '#d8383a', '#ff7a55']
/** Onde o fogo nasce: a boca do pescoço, sem cabeça nenhuma. */
const CORTE = [-35, -74] as const

function pecas() {
  const brecha = (d: string): Forma[] => [risco(d, FOGO[1], 2.6), risco(d, FOGO[2], 1.5), risco(d, FOGO[4], 0.6)]
  const corpo: Forma[] = [
    forma(liso([-45, -70, 1], [-43, -61], [-38, -51], [-33.5, -42], [-30, -33], [-24, -26], [-16, -26.5], [-9, -32], [4, -31.5], [18, -34], [27, -36], [33, -28], [42, -23], [51, -27], [55, -38], [56, -50], [51, -60], [41, -64.5], [27, -61], [12, -58.5], [0, -61], [-9, -67], [-16, -73], [-25, -80, 1]), PELO, 9),
    // músculos do pescoço, da espádua e da anca
    risco('M-40 -60C-32 -57 -25 -50 -21 -42', PELO[1], 1.2), risco('M-30 -67C-23 -63 -17 -56 -14 -49', PELO[1], 1), risco('M-9 -57C-3 -50 -4 -41 -10 -33', PELO[1], 1.3), risco('M-29 -36C-26 -40 -21 -41 -17 -39', PELO[1], 1),
    risco('M32 -57C26 -51 25 -42 29 -36', PELO[1], 1.3), risco('M36 -31C40 -34 46 -35 51 -33', PELO[1], 1),
    risco('M44 -61.5C50 -59 53 -54 53.5 -47', PELO[4], 1.4, 0.85), risco('M-20 -52C-15 -49 -12 -45 -12.5 -40', PELO[4], 1.3, 0.6), risco('M36 -52C41 -54 46 -52 48 -47', PELO[4], 1.2, 0.5),
    // o fogo aparece por baixo da pele
    ...brecha('M-38 -63L-33 -60L-33 -54L-27 -50L-27 -45'), ...brecha('M-33 -60L-27 -61'), ...brecha('M-33 -54L-36 -51'),
    ...brecha('M38 -47L43 -43.5L42 -38L47 -34'), ...brecha('M43 -43.5L49 -45'), ...brecha('M-20 -35L-16 -32L-17 -29'),
    // manta com franja
    forma(liso([1, -62, 1], [12, -59.5], [26, -62, 1], [28, -52], [27, -42, 1], [14, -39], [0, -41.5, 1], [-1, -52]), MANTA, 5),
    risco('M.5 -45.5C9 -43 19 -43 26.8 -46', OURO[3], 1.8), risco('M.2 -49C9 -46.5 19 -46.5 27.5 -49.5', OURO[2], 0.8),
    ...[7, 14, 21].map((x) => forma(`M${x} -57.5L${x + 2.6} -53.5L${x} -49.5L${x - 2.6} -53.5Z`, OURO, 2)),
    ...Array.from({ length: 8 }, (_, i) => { const x = 1.6 + i * 3.4; const y = -40.6 + Math.sin((i / 7) * Math.PI) * 1.6; return forma(`M${x - 1.2} ${y}L${x} ${y + 4.6}L${x + 1.2} ${y}Z`, OURO, 1.5) }),
    // a boca do pescoço, em brasa, e o aro de ferro
    chapa(liso([-45, -71], [-38, -78], [-26, -81], [-28, -75], [-37, -69]), FOGO[1]), chapa(liso([-42, -71.5], [-37, -76], [-29, -79], [-31, -75], [-38, -71]), FOGO[3]),
    forma(liso([-46, -70.5, 1], [-37, -68], [-29, -73], [-25.5, -80.5, 1], [-21.5, -77, 1], [-24.5, -69.5], [-35, -63], [-44.5, -65.5, 1]), ACO, 3.5),
    ...([[-41, -66.7], [-33.5, -66.7], [-27.2, -71.2]] as const).map(([x, y]) => forma(bola(x, y, 1.4), OURO, 1.5)),
  ]
  // As pernas nascem por baixo do corpo, que já traz a coxa e a espádua.
  const perna = (r: Rampa, atras: boolean): Forma[] => atras
    ? [forma(liso([-8, -6], [6, -8], [9, 0], [10, 8], [9.5, 13.5], [6, 16], [2.5, 13], [-3, 6]), r, 4.5), risco('M6.5 1C7.5 5 7.5 8 6.5 11', r[4], 0.9, 0.6)]
    : [forma(liso([-6, -8], [6, -8], [6.5, 1], [4, 9], [4.2, 15], [0, 17], [-3.8, 15], [-4, 8], [-6.5, 0]), r, 4.5), risco('M-3 0C-2.5 4 -2 7 -2 10', r[4], 0.9, 0.6)]
  const canela = (r: Rampa): Forma[] => [
    forma(liso([-3.8, -2], [0, -3.8], [3.8, -2], [2.8, 4], [2.6, 12], [4.6, 15.5], [4.4, 17.5, 1], [-3.8, 17.5, 1], [-3, 13], [-2.8, 4]), r, 3),
    // tufo no machinho e ferradura em brasa
    forma('M-4.6 16L4.9 16L6.2 22.5L-8 22.5Z', ACO, 3), risco('M-5.6 18.8L5.4 18.8', ACO[1], 0.8), risco('M-7.6 22.2L6 22.2', FOGO[1], 2.2), risco('M-7.2 22.2L5.6 22.2', FOGO[3], 1),
    forma(liso([-3.6, 13.5, 1], [0, 12.2], [4.6, 13, 1], [7, 18, 1], [3.6, 16.8], [1.6, 19, 1], [-0.6, 16.8], [-4, 18.4, 1]), r, 2),
  ]
  // Fogo do pescoço em três camadas, cada uma no seu ritmo; a base fica em 0,0 e ele corre para trás, como crina ao vento.
  const fogo1 = [forma(liso([-8, 5], [-11, -5], [-8, -16, 1], [-4, -11], [0, -23], [9, -35, 1], [12, -25], [19, -29], [31, -35, 1], [29, -23], [36, -21], [50, -22, 1], [39, -9], [26, -1], [10, 6]), [FOGO[0], '#a3202a', '#c9301c', '#f0521c', '#ff8a2e'], 6)]
  const fogo2 = [forma(liso([-6, 4], [-7.5, -4], [-4, -11, 1], [-1, -8], [4, -17], [12, -24, 1], [13, -16], [20, -18], [30, -22, 1], [26, -13], [36, -13, 1], [25, -4], [12, 2], [2, 6]), [FOGO[1], FOGO[2], '#ff7a24', '#ffa52e', '#ffd35c'], 5, true)]
  const fogo3 = [chapa(liso([-4, 4], [-5, -3], [-1, -8, 1], [1, -6], [9, -14, 1], [10, -8], [21, -12, 1], [15, -3], [5, 4]), '#ffe27a'), chapa(liso([-2, 3], [-2.5, -2], [2, -6, 1], [4, -4], [12, -7, 1], [7, 0], [2, 4]), '#fffbe0')]
  const cauda = [
    forma(liso([-5, -3], [4, -9], [15, -9], [24, -1], [33, -2, 1], [30, 7], [38, 13, 1], [28, 17], [31, 28, 1], [20, 24], [17, 36, 1], [10, 24], [6, 10], [-3, 5]), [FOGO[0], '#a3202a', '#d9381e', '#ff6a1e', '#ffa83a'], 5),
    chapa(liso([-1, -1], [6, -5], [14, -4], [22, 5, 1], [21, 9], [27, 15, 1], [20, 16], [21, 23, 1], [14, 18], [8, 7]), FOGO[3]), chapa(liso([1, 0], [6, -2], [12, 1], [17, 9, 1], [14, 10], [15, 16, 1], [9, 8]), FOGO[4]),
  ]
  // O cabresto partido, que balança solto.
  const redea = [
    ...([[0, 3.5], [-0.5, 9], [0.5, 14.5]] as const).map(([x, y], i) => i % 2 ? forma(bola(x, y, 1.5, 3.3), ACO, 2) : forma(`${bola(x, y, 2.6, 3.4)}${bola(x, y, 1, 1.8)}`, ACO, 2)),
    forma(liso([-3.5, 24, 1], [-3, 19.5], [0, 17.5], [3, 19.5], [3.5, 24, 1], [0, 25]), OURO, 2.5), forma(bola(0, 25.6, 1.3), OURO, 1.5),
  ]
  return { corpo, coxaF: perna(PELO, true), coxaT: perna(PELO_FUNDO, true), bracoF: perna(PELO, false), bracoT: perna(PELO_FUNDO, false), canelaF: canela(PELO), canelaT: canela(PELO_FUNDO), fogo1, fogo2, fogo3, cauda, redea, ...LINGUAS }
}

/** Mula sem Cabeça: do pescoço cortado sai só fogo, e ela galopa de ferradura em brasa. */
export function desenharMula(): Figura {
  const f = folhaDe('mula', pecas)
  const e = { t: 0, andando: 0, fase: 0, feitico: 0, recua: 0, ataca: 0, queda: 0 }
  const dobra = (x: number, y: number) => {
    const pescoco = suave(-6, -36, x) * suave(-44, -78, y)
    const s = Math.sin(e.t * 2)
    return [
      pescoco * (Math.sin(e.t * 1.6) * 1.2 + e.recua * 5 - e.ataca * 7 + e.feitico * 5),
      pescoco * (Math.sin(e.t * 1.6 + 0.8) * 1.4 - e.recua * 3 + e.ataca * 7 - e.feitico * 4 + e.queda * 14) + s * 0.5 * suave(30, 0, Math.abs(x - 8)) + Math.sin(e.fase + x * 0.05) * 1.5 * e.andando,
    ] as const
  }
  const corpo = new Malha(f.corpo, dobra)
  const presa = (coxa: 'coxaF' | 'coxaT' | 'bracoF' | 'bracoT', canela: 'canelaF' | 'canelaT', x: number, y: number) => {
    const baixo = new Membro(f[canela], 0, 0)
    const alto = new Membro(f[coxa], 0, 0).levar(baixo, true)
    baixo.cor.position.set(...(coxa.startsWith('coxa') ? [6, 13] as const : [0, 14.5] as const))
    alto.cor.position.set(x, y)
    return { alto, baixo, x, y }
  }
  // Na ordem do galope: as de trás empurram, as da frente alcançam.
  const patas = [presa('coxaT', 'canelaT', 29, -31.5), presa('bracoT', 'canelaT', -9, -33), presa('coxaF', 'canelaF', 43, -31.5), presa('bracoF', 'canelaF', -22, -33)] as const
  const solto = (p: 'fogo1' | 'fogo2' | 'fogo3' | 'cauda' | 'redea', x: number, y: number) => { const m = new Membro(f[p], 0, 0); m.cor.position.set(x, y); return m }
  const [fogo1, fogo2, fogo3] = [solto('fogo1', ...CORTE), solto('fogo2', ...CORTE), solto('fogo3', ...CORTE)]
  const [cauda, redea] = [solto('cauda', 53, -56), solto('redea', -40, -65)]
  const crina = ([[-17, -73, 16, 0.6], [-10, -68, 14, 0.65], [-3, -62.5, 11, 0.7]] as const).map(([x, y, alto, giro], i) => new Chama(f, x, y, alto, giro, i))
  const cascos = patas.map((_, i) => new Chama(f, 5, 21, 9, 0.9, i + 9))
  patas.forEach((p, i) => p.baixo.levar(cascos[i]!, true))
  const brasas = new Soltas(f.brasa, [[-30, -84, 1.6], [-18, -88, 1.2], [60, -44, 1.3], [-6, -76, 1.1], [68, -34, 1], [-40, -80, 1.2]], 34)
  const partes = [cauda, patas[0].alto, patas[1].alto, patas[2].alto, patas[3].alto, ...crina, fogo1, corpo, fogo2, fogo3, redea]
  const tudo = juntar(partes)
  tudo.addChild(brasas.cor)
  // Empina apoiada nos cascos de trás.
  const APOIO = [40, -2] as const
  tudo.pivot.set(...APOIO)
  tudo.x = APOIO[0]
  const braco = new Container()
  let raiz: Container | null = null
  tudo.onRender = () => {
    Object.assign(e, momento(raiz!, braco))
    const { t, andando, fase } = e
    const fogo = (1 + e.feitico * 0.4 + e.recua * 0.12 + e.ataca * 0.1) * (1 - e.queda * 0.9)
    const empina = e.recua * 0.24 + e.feitico * 0.15 - e.ataca * 0.05
    const galope = Math.sin(fase)
    tudo.rotation = empina + galope * 0.05 * andando - e.queda * 0.12
    tudo.y = APOIO[1] - 4 - Math.abs(Math.cos(fase)) * 5 * andando
    patas.forEach((p, i) => {
      const frente = i % 2 === 1
      const k = Math.sin(fase + (frente ? 2.3 : 0) + (i > 1 ? 0.5 : 0))
      // Parada, ela escava o chão com uma pata, pronta para o atropelo.
      const cava = i === 3 ? (0.45 + Math.max(0, Math.sin(t * 1.9)) * 0.3) * (1 - andando) * (1 - e.ataca) : 0
      // As da frente dobram no alto e descem esticadas no golpe.
      p.alto.cor.rotation = k * 0.75 * andando + (frente ? (e.recua * (i === 3 ? 1.1 : 0.8) + e.feitico * 0.7 + cava + e.ataca * 0.35) : -empina * 0.9) + e.queda * (frente ? 0.7 : -0.6)
      p.baixo.cor.rotation = -Math.max(0, Math.cos(fase + (frente ? 2.3 : 0))) * 0.9 * andando - (frente ? e.recua * 1.2 + e.feitico * 0.9 + cava * 1.9 : 0) - e.queda * (frente ? 1.2 : -0.8)
      cascos[i]!.arder(t, fogo * (0.75 + andando * 0.6), 0.2)
    })
    const [dx, dy] = dobra(...CORTE)
    const vento = andando * 0.35 + e.ataca * 0.3 - e.feitico * 0.1
    const [a, b, c] = [Math.sin(t * 5.3), Math.sin(t * 7.1 + 1), Math.sin(t * 9.7 + 2)]
    for (const [m, r, larga, alta] of [[fogo1, a, 0.05, 0.09], [fogo2, b, 0.07, 0.13], [fogo3, c, 0.09, 0.17]] as const) {
      m.cor.position.set(CORTE[0] + dx, CORTE[1] + dy)
      m.cor.scale.set((1 - r * larga) * Math.min(1.2, fogo), (1 + r * alta) * fogo)
      m.cor.skew.x = -(Math.sin(t * 3.1 + alta * 9) * 0.1) - vento * 0.5
      m.cor.rotation = -empina * 0.7 + vento * 0.4
    }
    cauda.cor.rotation = Math.sin(t * 2.3) * 0.1 - andando * 0.55 - e.recua * 0.25 + e.queda * 0.4
    cauda.cor.scale.set(0.92 * (1 + Math.sin(t * 7.7) * 0.06) * Math.max(0.2, fogo), (1 + Math.sin(t * 6.1 + 1) * 0.08) * Math.max(0.2, fogo))
    cauda.cor.skew.x = Math.sin(t * 4.3) * 0.1
    const [rx, ry] = dobra(-40, -65)
    redea.cor.position.set(-40 + rx, -65 + ry)
    redea.cor.rotation = Math.sin(t * 2.1 + 1) * 0.12 - tudo.rotation + Math.sin(fase + 1) * 0.4 * andando + e.recua * 0.3 - e.ataca * 0.4
    for (const c of crina) {
      const [x, y] = dobra(c.x, c.y)
      c.cor.position.set(c.x + x, c.y + y)
      c.arder(t, fogo, vento * 0.6)
    }
    brasas.andar(t, fogo)
    for (const p of partes) p.copiar()
  }
  const figura = montar([sombra(54, 8), tudo], 1.9, 85.5, 45, { x: -28, y: -90 }, {
    braco,
    passo: (k, forca) => { e.fase = k; e.andando = forca },
    quadro: (t) => { e.t = t },
  })
  raiz = figura.raiz
  return figura
}
