import { Container } from 'pixi.js'
import { FOGO, OURO } from '../aluno/cores'
import { bola, chapa, forma, risco, tubo, type Forma, type Rampa } from '../aluno/pincel'
import { montar, sombra, type Figura } from '../tracos'
import { espinha, faixa, lado, liso } from './formas'
import { Chama, folhaDe, juntar, LINGUAS, Malha, Membro, momento, Soltas, suave } from './montagem'

const COBRA: Rampa = ['#2c0a24', '#6d1228', '#b3241f', '#e8501f', '#ff9634']
const FUNDO: Rampa = ['#2c0a24', '#4f0d24', '#8a1a20', '#b8331d', '#e8501f']
const VENTRE: Rampa = ['#6d1228', '#c0561f', '#ef9a2e', '#ffd35c', '#fff3ae']
const OSSO: Rampa = ['#4a2430', '#a67458', '#dcb886', '#fff0c8', '#ffffff']

/** Do rabo ao pescoço. */
const CORPO = espinha([[88, -34, 0.8], [87, -21, 2.8], [76, -11, 5.4], [54, -8, 8], [28, -10, 10], [2, -12.5, 11], [-19, -23, 12], [-17, -38, 13], [3, -45, 13.5], [27, -49, 14], [44, -59, 13.8], [44, -74, 13], [29, -83, 12.5], [9, -80, 12]])
const N = CORPO.length - 1
/** Onde o corpo guarda os olhos que comeu. */
const OLHOS = ([[46, 2.7], [57, 3.2], [68, 3.4], [80, 3.6], [91, 3.7], [102, 3.6], [113, 3.4]] as const).map(([i, r]) => [...lado(CORPO, i, 0.24), r] as const)
const PESCOCO = [6, -78] as const

function pecas() {
  const corpo: Forma[] = [forma(tubo(...CORPO.filter((_, i) => i % 5 === 0 || i === N)), COBRA, 9)]
  corpo.push(forma(faixa(CORPO, -0.97, -0.34, 8), VENTRE, 5, true))
  for (let i = 12; i < N; i += 3) {
    const [a, b, c] = [lado(CORPO, i, -0.95), lado(CORPO, i + 1, -0.64), lado(CORPO, i, -0.35)]
    corpo.push(risco(`M${a}C${b} ${b} ${c}`.replaceAll(',', ' '), VENTRE[1], 0.9))
  }
  corpo.push(risco(`M${Array.from({ length: N - 12 }, (_, k) => lado(CORPO, k + 10, -0.33).join(' ')).join('L')}`, COBRA[1], 0.8))
  for (let i = 18, k = 0; i < N - 2; i += 4, k++) for (const u of k % 2 ? [0.02, 0.62] : [0.34, 0.86]) {
    const [x, y] = lado(CORPO, i, u)
    const r = Math.min(2.2, CORPO[i]![2] * 0.17)
    corpo.push(risco(`M${x - r} ${y - r * 0.4}C${x - r * 0.4} ${y + r} ${x + r * 0.4} ${y + r} ${x + r} ${y - r * 0.4}`, COBRA[2], 0.9))
  }
  // Uma luz fina nas costas, para o corpo parecer molhado de fogo.
  corpo.push(risco(`M${Array.from({ length: 74 }, (_, k) => lado(CORPO, k + 34, 0.74).join(' ')).join('L')}`, '#ffc33d', 1.1, 0.55))

  const olho = (r: number): Forma[] => [forma(bola(0, 0, r + 1, r * 0.86 + 0.6), OSSO, 3), chapa(bola(-0.2, 0, r * 0.68), FOGO[2]), chapa(bola(-0.2, 0.4, r * 0.44), FOGO[3]), chapa(bola(-0.2, 0, r * 0.2, r * 0.6), '#1d0a18'), chapa(bola(r * 0.3, -r * 0.32, r * 0.2), '#ffffff')]
  const cabeca: Forma[] = [
    // chifre de trás
    forma(liso([-5, -91, 1], [-1, -101], [9, -107], [20, -106, 1], [12, -102], [7, -96], [5, -90, 1]), FUNDO_OSSO, 4),
    forma(liso([12, -67, 1], [18, -78], [14, -91], [2, -96], [-9, -93.5], [-17, -86], [-27, -82], [-38, -77.5], [-43.5, -72], [-42, -66.5], [-36, -65.5], [-24, -65.5], [-10, -63.5], [2, -60], [9, -61]), COBRA, 9),
    // focinho dourado
    forma(liso([4, -94.5], [-9, -91.5], [-17, -84], [-28, -80], [-39, -75.5, 1], [-30, -78], [-20, -79], [-11, -80, 1], [-8, -87], [0, -91.5]), VENTRE, 4, true),
    risco('M-41.5 -66.500C-30 -64.5 -16 -65 -4 -60.5', COBRA[0], 1.2),
    risco('M-25 -79.500C-23 -77.5 -22.5 -75 -23.5 -72.500M-30 -77.500C-28.5 -76 -28 -74 -28.5 -72', COBRA[2], 1),
    chapa(bola(-39, -73.2, 1.7, 1.1), '#1d0a18'),
    // presas de cima
    ...([[-37.5, 11, 2.5], [-29, 5.5, 1.9], [-21.5, 6.5, 2], [-13.5, 5, 1.8]] as const).map(([x, h, l]) => forma(liso([x - l, -66.5, 1], [x - l * 0.6, -66 + h * 0.6], [x + 0.6, -66 + h, 1], [x + l * 0.9, -66 + h * 0.5], [x + l, -66, 1]), OSSO, 2.5)),
    // rugas e escamas do rosto
    ...([[3, -76], [9, -80], [8, -71], [2, -68], [13, -74]] as const).map(([x, y]) => risco(`M${x - 2.2} ${y - 0.7}C${x - 1} ${y + 1.8} ${x + 1} ${y + 1.8} ${x + 2.2} ${y - 0.7}`, COBRA[1], 1)),
    // olho em brasa
    chapa(bola(-7, -76.5, 8.2, 6.6), '#7a1420', 0.55),
    forma(bola(-7, -77, 6.4, 5.2), [COBRA[0], '#e88a2a', '#ffc33d', '#ffe97a', '#fffbe0'], 4),
    chapa(bola(-8.2, -76.8, 3.4, 4.4), FOGO[2]), chapa(bola(-8.4, -76.8, 1.3, 4.3), '#1d0a18'), chapa(bola(-5.3, -79.3, 1.2), '#ffffff'),
    forma(liso([-20, -78.5, 1], [-12, -84], [-2, -86], [7, -86.5, 1], [2, -82], [-5, -80], [-12, -78.5], [-18, -75.5, 1]), FUNDO, 3),
    // chifre da frente
    forma(liso([-0.5, -90, 1], [1, -101], [10, -110], [27, -112, 1], [18, -106], [14.5, -98], [12, -88.5], [5, -86]), OSSO, 5),
    risco('M1.5 -96C5 -94 9 -93.5 13 -94.500M4.5 -102.500C8 -100.5 11.5 -100 15.5 -101', OSSO[1], 1.1),
    // argola antiga presa no chifre
    forma(liso([-0.5, -92, 1], [6, -90], [13, -92.5, 1], [12.8, -88.8, 1], [6, -86], [-1, -88.2, 1]), OURO, 2.5),
  ]
  const queixo: Forma[] = [
    forma(liso([11, -64, 1], [8, -53], [-6, -49.5], [-22, -51], [-33, -56], [-38, -63, 1], [-24, -64], [-6, -66]), FUNDO, 6),
    chapa(liso([-35, -62.5, 1], [-24, -56], [-8, -54], [4, -60, 1], [-4, -66], [-24, -66]), '#3d0a22'),
    chapa(liso([-28, -60, 1], [-18, -61.5], [-6, -60], [0, -61, 1], [-6, -56.5], [-18, -56.5]), '#ff8a5c'),
    chapa(liso([-24, -60, 1], [-16, -60.5], [-7, -59, 1], [-15, -58]), '#ffc09a'),
    ...([[-34, 6], [-25.5, 4.5], [-17.5, 4.5]] as const).map(([x, h]) => forma(`M${x - 1.9} -59.500L${x} ${-60 - h}L${x + 2.2} -58.500Z`, OSSO, 2)),
    risco('M-30 -54.500C-18 -50.5 -4 -50 6 -55', VENTRE[2], 1.6),
  ]
  return { corpo, cabeca, queixo, olho1: olho(3.2), fechado: [forma(bola(0, 0, 4.2, 3.3), COBRA, 3), risco('M-3.4 .2C-1.5 1.8 1.5 1.8 3.4 .2', COBRA[0], 1.2)], ...LINGUAS }
}
const FUNDO_OSSO: Rampa = ['#4a2430', '#7d5145', '#a67458', '#dcb886', '#fff0c8']

/** Serpente de fogo dos campos: guarda no corpo os olhos que comeu, e é deles a luz que a acende. */
export function desenharBoitata(): Figura {
  const f = folhaDe('boitata', pecas)
  const e = { t: 0, andando: 0, fase: 0, feitico: 0, recua: 0, ataca: 0, queda: 0 }
  const dobra = (x: number, y: number) => {
    const alto = suave(-20, -84, y)
    const rabo = suave(40, 88, x) * suave(-48, -28, y)
    const onda = Math.sin(e.t * 1.7 + y * 0.045)
    // Ao chegar, o corpo serpenteia de verdade; parado, só respira.
    const anda = Math.sin(e.fase * 0.9 + x * 0.06) * 3 * e.andando * (1 - alto * 0.5)
    return [
      onda * 1.6 * alto + (e.recua * 9 - e.ataca * 13 + e.feitico * 5) * alto + Math.sin(e.t * 2.2) * 2.4 * rabo,
      Math.sin(e.t * 1.7 + x * 0.05 + 1) * 0.9 * alto + anda * (y < -14 ? 1 : 0.35) + (e.ataca * 7 - e.recua * 3 - e.feitico * 5 + e.queda * 16) * alto + Math.sin(e.t * 2.2 + 1) * 2.2 * rabo,
    ] as const
  }
  const corpo = new Malha(f.corpo, dobra)
  const cabeca = new Membro(f.cabeca, ...PESCOCO)
  const queixo = new Membro(f.queixo, 8, -64)
  // Crista: chamas maiores perto da cabeça e miúdas no rabo.
  const crista = [[14, 0.9, 13], [21, 0.9, 11], [29, 0.86, 13], [37, 0.86, 12], [94, 0.8, 16], [100, 0.8, 23], [106, 0.8, 22], [112, 0.8, 27], [118, 0.8, 25]]
    .map(([i, u, alto], k) => {
      const [[x, y], [a, b]] = [lado(CORPO, i!, u!), lado(CORPO, i!, 0)]
      // Nasce na pele e aponta para fora, puxada para cima como todo fogo.
      const giro = Math.atan2(x - a, -(y - b))
      return new Chama(f, x, y, alto!, Math.max(-0.5, Math.min(1.25, giro * 0.72)), k)
    })
  const juba = ([[13, -66, 30, 1.25], [17, -76, 36, 0.95], [16, -86, 38, 0.7], [8, -92, 30, 0.5]] as const).map(([x, y, alto, giro], k) => new Chama(f, x, y, alto, giro, k + 20))
  for (const j of juba) cabeca.levar(j, true)
  cabeca.levar(queixo, true)
  const olhos = OLHOS.map(([x, y, r]) => ({ aberto: new Membro(f.olho1, 0, 0), fechado: new Membro(f.fechado, 0, 0), x, y, k: r / 3.2 }))
  const brasas = new Soltas(f.brasa, [[-8, -30, 1.2], [20, -50, 1.5], [50, -70, 1.3], [66, -16, 1.1], [34, -88, 1.6], [6, -90, 1.2], [80, -30, 1]], 44)
  const partes = [...crista, corpo, ...olhos.flatMap((o) => [o.aberto, o.fechado]), cabeca]
  const tudo = juntar(partes)
  tudo.addChild(brasas.cor)
  const braco = new Container()
  let raiz: Container | null = null
  tudo.onRender = () => {
    Object.assign(e, momento(raiz!, braco))
    const { t } = e
    const fogo = (1 + e.feitico * 0.55 + e.recua * 0.2 + e.andando * 0.12) * (1 - e.queda * 0.85)
    for (const c of crista) {
      const [dx, dy] = dobra(c.x, c.y)
      c.cor.position.set(c.x + dx, c.y + dy)
      c.arder(t, fogo, -e.ataca * 0.3)
    }
    for (const j of juba) j.arder(t, fogo, e.ataca * 0.35 + e.andando * 0.2)
    const [dx, dy] = dobra(...PESCOCO)
    cabeca.cor.position.set(PESCOCO[0] + dx, PESCOCO[1] + dy)
    cabeca.cor.rotation = Math.sin(t * 1.7 - 0.7) * 0.035 + e.recua * 0.16 - e.ataca * 0.1 + e.feitico * 0.2 - e.queda * 0.5
    // A boca abre no recuo e no feitiço e fecha na mordida.
    queixo.cor.rotation = -0.02 - Math.max(0, Math.sin(t * 1.3)) * 0.05 - e.recua * 0.3 - e.feitico * 0.34 - e.queda * 0.2
    olhos.forEach((o, i) => {
      const [dx, dy] = dobra(o.x, o.y)
      const pisca = e.queda > 0.2 || (t + i * 1.7) % 6.3 < 0.16
      for (const m of [o.aberto, o.fechado]) { m.cor.position.set(o.x + dx, o.y + dy); m.cor.scale.set(o.k * (1 + e.feitico * 0.18)) }
      o.aberto.cor.visible = !pisca
      o.fechado.cor.visible = pisca
    })
    brasas.andar(t, fogo)
    for (const p of partes) p.copiar()
  }
  const figura = montar([sombra(66, 26), tudo], 1.9, 85.5, 44, { x: -36, y: -66 }, {
    braco,
    passo: (k, forca) => { e.fase = k; e.andando = forca },
    quadro: (t) => { e.t = t },
  })
  raiz = figura.raiz
  return figura
}
