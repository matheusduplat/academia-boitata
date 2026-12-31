import { ACO, AZUL, CONCHA, COURO, CREME, FOGO, OURO, RUBI, VIDRO, type Visual } from './cores'
import { bola, chapa, forma, mistura, rampaDe, risco, tubo, type Forma, type Rampa } from './pincel'

const FITAS = ['#e0503f', '#3f8ff0', '#ffcf5c', '#57b545'] as const

export function capa(v: Visual): Forma[] {
  if (v.materia === 'ilusao') return [forma('M22 40C15 46 11.5 55 9.5 66.5L14 62L17.5 67L21 62L26 65L31 42Z', v.capa), risco('M20.5 46C17 53 15 58 14 61.5M24 47C21.5 54 20.8 58 21 61.5', v.capa[1], 0.9)]
  return [forma('M21 40C15 46 11 54 8 64L12 63L14 66L18 64L22 66L28 60L30 41Z', v.capa), risco('M20 46C17 52 14.5 58 13.5 63.5M24 47C21 54 20 58 20 63', v.capa[1], 0.9)]
}

export const pernaDeTras = (v: Visual): Forma[] => [
  forma('M23.6 56L28.2 56L28 65L24 65Z', escuro(v.calca), 3), forma('M23.4 63.5L28.5 63.5L28.7 66L31 68C31.8 70 30.5 70 29.5 70L23.2 70Z', escuro(v.materia === 'runas' ? ACO : COURO), 3),
]
export function pernaDaFrente(v: Visual): Forma[] {
  const bota = v.materia === 'runas' ? ACO : COURO
  return [
    forma('M29.8 56L34.6 56L34.5 65L30 65Z', v.calca, 3), forma('M29.2 62.8L35 62.8L35.4 66L38.6 68C39.5 70 38 70 37 70L29.2 70Z', bota, 3),
    risco('M29.6 64.2L35 64.2', v.materia === 'runas' ? ACO[1] : OURO[2], 0.9),
  ]
}
/** O que fica do lado de lá perde luz. */
function escuro(r: Rampa) { return r.map((c) => mistura(c, '#1c0820', 0.3)) as unknown as Rampa }

const PESCOCO = 'M27.4 33L33.2 33L33.7 41L27 41Z'
const TUNICA = 'M22.5 39.5C21.4 43 22.4 47 23 49.5C20.6 53.5 19 57.5 18.6 61.5L22 60.3L25 63L28.5 60.5L32 63L35 60.3L38.2 61.8C37.6 57 36 53 34 49.5C35 46 35.4 42.5 34 39.5Z'
const BARRA = 'M19.2 59.8L22 58.9L25 61.6L28.5 59.1L32 61.6L35 58.9L37.7 60.2'
const cinto = (fivela: Rampa = OURO): Forma[] => [forma('M22.6 48.2L34.4 48.2L34.2 51.2L22.8 51.2Z', COURO, 2), forma('M27.9 47.7L31.7 47.7L31.7 51.7L27.9 51.7Z', fivela, 2)]

export function tronco(v: Visual): Forma[] {
  const t = v.traje
  const base = [forma(PESCOCO, v.pele, 3), chapa('M27.5 36C30 38.5 32 38.5 33.4 36L33.6 38.5L27.2 38.5Z', v.pele[1], 0.55), forma(TUNICA, t), risco(BARRA, v.friso, 1.1), risco('M25 53C23.8 55.5 23.3 57 23.2 58.5M31.5 53C32.3 55 32.6 57 32.6 58.8', t[1], 0.8)]
  switch (v.materia) {
    case 'runas': return [...base,
      forma('M22.2 40C21.2 44 22 47.5 23 50L34 50C35.4 46.5 35.5 43 34.5 40C31 41.8 25.8 41.8 22.2 40Z', ACO), risco('M28.5 41.5L28.5 48', ACO[2], 0.8),
      ...cinto(), forma('M24 51.5L33.5 51.5L34.5 57L28.8 59.5L23 57Z', ACO, 3), risco('M28.8 52L28.8 58.5', ACO[2], 0.8),
    ]
    case 'elementos': return [...base, forma('M25 39L29.5 46L33.8 39Z', CREME, 3), ...cinto(), forma('M19.5 45C18.5 40 21 38 25 38.5C26 41 25.5 44 23 46.5L22 44.5Z', FOGO, 3)]
    case 'alquimia': return [...base,
      // avental, lenço e frascos no cinto
      forma('M24.5 42.5L33 42.5L35.4 58C31 60 26 60 21.8 58Z', COURO), risco('M23 56.5C27 58.2 31 58.2 34.3 56.5', COURO[4], 0.6),
      forma('M23.5 38.5C27 41.5 32 41.5 34.5 38.5C35.5 41.5 32 44.5 29 44.2C26 44.3 22.5 41.5 23.5 38.5Z', OURO, 3), forma('M22.6 48.2L34.4 48.2L34.3 50.4L22.7 50.4Z', COURO, 2),
      ...(['#ff7ab0', '#6fd0ff', '#ffd84f'] as const).flatMap((c, i) => { const x = 25 + i * 3.8; return [forma(`M${x - 1.3} 49L${x + 1.3} 49L${x + 1.5} 54C${x + 1} 55.5 ${x - 1} 55.5 ${x - 1.5} 54Z`, rampaDe(c), 2), risco(`M${x - 0.9} 48L${x + 0.9} 48`, CREME[2], 1.3)] }),
    ]
    case 'invocacao': return [...base, ...cinto(CREME),
      // poncho listrado e colar de contas
      forma('M29 37.5C21.5 39 16.5 46.5 15.6 54.5L19.5 52.5L22.5 56L26 52.8L29.5 56L33 52.8L36.5 55.5L40.5 53.5C39.8 46.5 36.5 39.5 29 37.5Z', t, 6),
      risco('M18.3 48C25 51.5 33 51.5 39 47.5', CREME[3], 1.5), risco('M19.8 45C25.5 48 32.5 48 37.8 44.7', '#3f8ff0', 1.1), risco('M17.2 51.2L19.6 50L22.6 53.5L26 50.4L29.5 53.5L33 50.4L36.4 53L39.5 51.3', '#e0503f', 1),
      ...([[24.3, 40.2], [26.4, 42.3], [29.4, 43.2], [32.4, 42.3], [34.5, 40.2]] as const).map(([x, y], i) => forma(bola(x, y, 1.3), rampaDe(FITAS[i % 4]!), 1)),
    ]
    default: return [...base,
      // casaca de duas cores, com losangos e gola de pontas
      forma('M29 40L34 39.5C35.4 42.5 35 46 34 49.5C36 53 37.6 57 38.2 61.8L35 60.3L32 63L28.9 60.7Z', metade(v), 4, true), risco('M29 59.2L32 61.6L35 58.9L37.7 60.2', OURO[3], 1.1),
      ...([[25.5, 45.2], [25, 55.5]] as const).map(([x, y]) => chapa(`M${x} ${y - 3}L${x + 1.9} ${y}L${x} ${y + 3}L${x - 1.9} ${y}Z`, OURO[3])), chapa('M32.3 52.5L34.2 55.5L32.3 58.5L30.4 55.5Z', t[2]), ...cinto(RUBI),
      forma('M22.5 38.5L20.6 43.5L25 42L28.8 46.5L32.2 42L36.5 43L34.6 38.5C31 40 26 40 22.5 38.5Z', CREME, 3), ...[[20.6, 43.9], [28.8, 47], [36.5, 43.4]].map(([x, y]) => forma(bola(x!, y!, 0.9), OURO, 1)),
    ]
  }
}

/** Quem é de Ilusão veste duas cores. */
const metade = (v: Visual): Rampa => rampaDe(v.heroi ? '#4fcfc6' : mistura(v.capa[3], '#ffffff', 0.12))
const haste = (x: number, topo: number): Forma => forma(tubo([x + 0.3, 70, 1.1], [x + 0.3, 46, 1.1], [x, topo, 1.1]), COURO, 2)
const mao = (x: number, y: number, v: Visual): Forma => forma(bola(x, y, 2.5, 2.4), v.pele, 3)

/** O braço que segura a arma e gira pelo ombro. */
export function bracoDaArma(v: Visual): Forma[] {
  switch (v.materia) {
    case 'runas': return [forma(tubo([24, 43.5, 2.9], [20.5, 46.5, 2.8], [19, 49, 2.5]), v.traje, 3), mao(18.6, 50.2, v)]
    case 'alquimia': return [forma(tubo([32.5, 42.5, 2.9], [36.5, 47.8, 2.9], [42, 46.5, 2.5]), v.traje, 3), forma('M40.2 43.7L42.8 43.3L43.8 48.5L41.2 49.2Z', COURO, 2), mao(46.2, 45, v)]
    default: return [forma(tubo([32.5, 42.5, 2.9], [36, 47, 2.9], [41.2, 47.2, 2.5]), v.materia === 'ilusao' ? metade(v) : v.traje, 3), forma('M39.8 44.3L42.6 44.6L42.4 50L39.6 50Z', v.materia === 'elementos' ? OURO : CREME, 2), mao(45, 47.3, v)]
  }
}
/** Por onde cada um segura a arma. */
export const PEGADA: Record<Visual['materia'], readonly [number, number]> = { runas: [18.6, 50.2], elementos: [45, 47.3], alquimia: [46.2, 45], invocacao: [45, 47.3], ilusao: [45, 47.3] }

/** A arma é solta da mão, para continuar em pé quando o braço sobe. */
export function arma(v: Visual): Forma[] {
  switch (v.materia) {
    case 'runas': return [
      forma(tubo([19.8, 53, 1.2], [15, 37, 1.2], [10.5, 23, 1.2]), COURO, 2),
      forma('M0.5 17.5L12.5 12.5L17 23.5L5 28.5Z', ACO), forma('M5 15.6L8.2 14.3L12.7 25.3L9.5 26.6Z', v.heroi ? CONCHA : OURO, 2), risco('M2.5 19L5.3 26M13 15L15.6 21.5', ACO[2], 0.8),
    ]
    case 'elementos': return [
      haste(45.3, 25), forma(bola(45.3, 27.4, 2.3, 1.2), OURO, 2),
      forma('M43.5 25.5C36.5 22 36.5 14 42 10.5C39.5 15.5 40.5 20 45.2 22C50 20 51 15.5 48.5 10.5C54 14 54 22 47 25.5Z', v.heroi ? ACO : OURO, 2),
      forma('M45.3 6.5L48.7 13.3L45.3 20L41.9 13.3Z', FOGO, 3), risco('M45.3 8.5L45.3 18', FOGO[4], 0.7),
    ]
    case 'alquimia': return [
      // balão borbulhando, erguido na mão
      forma('M45 22.5L50 22.5L49.6 31L45.4 31Z', VIDRO, 2), forma(bola(47.5, 36.5, 7.2), VIDRO, 4),
      chapa('M41.3 35.5C43.5 33.8 45.5 36.8 48 35.5C50 34.3 52 34.8 53.7 35.8C54 40.5 51 42.9 47.5 42.9C44 42.9 41 40.5 41.3 35.5Z', '#4fae3a'), chapa('M42 38C44 36.8 46 39.3 48.5 38C50.5 37 52 37.5 53.3 38.3C52.7 41.3 50.5 42.9 47.5 42.9C44.5 42.9 42.3 41.3 42 38Z', '#8fdb4c'),
      ...([[45, 39.8, 0.9], [49.5, 40.6, 0.7], [48, 32.5, 0.7], [47, 29.5, 0.5]] as const).map(([x, y, r]) => chapa(bola(x, y, r), '#efffc8')), risco('M42.6 34C43.2 32.3 44.3 31.3 45.5 30.9', '#ffffff', 1.1, 0.9),
      forma('M44.3 20L50.7 20L50.3 23.2L44.7 23.2Z', OURO, 2),
    ]
    case 'invocacao': return [
      haste(45.3, 24), forma(tubo([45.3, 27, 1.15], [45.2, 18, 1.2], [48.5, 13, 1.2], [53, 14.5, 1.1], [53, 18.5, 0.9]), COURO, 2),
      ...FITAS.map((c, i) => risco(`M46 26C${48 + i * 1.6} ${28 + i} ${46.5 + i * 1.8} ${32 + i} ${48 + i * 1.8} ${36.5 - i * 0.8}`, c, 1.5)),
      forma('M49.6 25C50 20 51 18.7 53 18.7C55 18.7 56 20 56.4 25L57.3 26.5L48.7 26.5Z', OURO, 3), forma(bola(53, 27.4, 1.3), COURO, 1), forma(bola(45.5, 26.5, 1.8, 1.2), RUBI, 1),
    ]
    default: return [
      // espelho de mão emoldurado pela lua
      forma(tubo([44.3, 50, 1.2], [46, 43, 1.2], [48.6, 35, 1.2]), OURO, 2), forma(bola(50.3, 27.2, 7.7), OURO, 4), forma(bola(50.3, 27.2, 5.5), rampaDe('#b996f2'), 4),
      risco('M47.3 28.7L52 23.4M49.5 30.2L53.3 25.9', '#ffffff', 1.1, 0.85), ...([[49.8, 18.7], [58.3, 27], [50.6, 35.7]] as const).map(([x, y]) => forma(bola(x, y, 1.5), RUBI, 1)),
    ]
  }
}

const RUNA = 'M46 45L46 58.5M42 49.5L46 45L50 49.5M42.2 54L49.8 54'
/** O outro braço. Em Runas é ele que ergue o escudo, na frente do corpo. */
export function outroBraco(v: Visual): Forma[] {
  if (v.materia !== 'runas') return [forma(tubo([23, 43, 2.7], [21.2, 47.3, 2.6], [22.4, 51, 2.5]), escuro(v.traje), 3), forma(bola(23, 53, 2.2), escuro(v.pele), 3)]
  const manguito = forma(tubo([33, 43.5, 2.9], [37.5, 47.5, 2.8]), v.traje, 3)
  const cravos = ([[38.3, 41.8], [53.7, 41.8], [46, 63.3]] as const).map(([x, y]) => chapa(bola(x, y, 0.9), v.heroi ? OURO[4] : ACO[4]))
  if (v.heroi) return [manguito,
    // escudo com a onda presa dentro
    forma('M36.5 40L55.5 40C56.3 51 53.4 60 46 65.5C38.6 60 35.7 51 36.5 40Z', OURO, 3), forma('M38.8 42.3L53.2 42.3C53.6 50.8 51.3 57.8 46 62.3C40.7 57.8 38.4 50.8 38.8 42.3Z', AZUL, 5, true),
    forma('M39.5 52.5C42.3 53.7 43.5 50.8 43.1 48.2C44.8 44.5 50.2 45 51 49.2C49.3 48 47.7 48.8 48.1 50.9C48.5 53 51 53.4 52.2 52.2C51.3 56.2 49.2 59.7 46 62.3C42.7 59.7 40.4 56.2 39.5 52.5Z', rampaDe('#38b6c4'), 4, true), risco('M39.7 52.6C42.3 53.7 43.5 50.8 43.1 48.2C44.8 44.5 50.2 45 51 49.2', '#ffffff', 1), ...cravos]
  return [manguito,
    forma('M36.5 40L55.5 40C56.3 51 53.4 60 46 65.5C38.6 60 35.7 51 36.5 40Z', ACO, 3), forma('M39 42.5L53 42.5C53.4 50.7 51.2 57.5 46 62C40.8 57.5 38.6 50.7 39 42.5Z', AZUL, 6, true),
    risco(RUNA, '#d9efff', 1.7), ...cravos]
}
/** Ombreira, por cima de tudo menos do escudo. */
export const ombro = (v: Visual): Forma[] => v.materia === 'runas' ? [forma(bola(23.8, 42.3, 4.5, 3.9), ACO, 4), risco('M20.3 44C22.5 45.6 25.2 45.4 27 43.8', v.friso, 1)] : []
