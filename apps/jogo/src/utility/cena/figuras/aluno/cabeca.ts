import type { HeroiId } from '@boitata/combate'
import { ACO, AZUL, CONCHA, COURO, CREME, FOGO, OURO, RUBI, type Visual } from './cores'
import { bola, chapa, forma, rampaDe, risco, type Forma } from './pincel'
import { TINTA } from '../tinta'

/** Caracóis: um contorno só em volta de todos. */
const cachos = (lista: readonly (readonly [number, number, number])[]) => lista.map((c) => bola(...c)).join('')
const temChapeu = (v: Visual) => v.heroi === 'tico' || v.heroi === 'icaro' || v.heroi === 'quiteria' || (!v.heroi && v.materia === 'alquimia')

/** Cabelo que passa por trás do pescoço e dos ombros. */
export function cabeloDeTras(v: Visual): Forma[] {
  const c = v.cabelo
  if (v.penteado === 1) {
    const alto = temChapeu(v) ? [] : [[21, 14.5, 6], [28, 11.4, 6.4], [35.5, 12.2, 6], [41, 17.5, 4.8]] as const
    return [forma(cachos([[17.5, 22, 5.8], [17.8, 29.5, 5.4], [20.5, 35, 4.4], ...alto]), c, 6), risco('M14.5 21C15 19 16.5 18.5 18 19M14.8 29C15.5 27 17 27 18.2 27.8M19 35C19.5 33.5 21 33.5 22 34.5', c[4], 0.8, 0.8)]
  }
  if (v.penteado === 2) return [forma('M21 34C16.5 30 15 23 17 18L13.8 15.6L18.8 13.8C19.8 11 23 9.4 25.6 9.6L26.4 6.2L31 9L36.2 7L37 11L41.8 13.2L40 25L28 36Z', c)]
  if (v.penteado === 0) return [forma('M20.5 20C13 26 14.5 37 12.8 46C12.2 51 14 54.5 16.2 55C16.8 52.5 18 52 19 54C22.5 54.5 25 51 26.5 46L36 34L38 20Z', c), risco('M16.5 34C16 41 15.5 46 15.8 51M20 37C19.5 43 19.5 47 19.6 51', c[1], 0.9)]
  return [forma('M20 34C14.5 28 15 17.5 23 14.5C30 11.5 39 13.5 40 21L38 33L26 37Z', c)]
}
/** A trança balança sozinha. */
export function tranca(v: Visual): Forma[] {
  if (v.penteado !== 3) return []
  const laco = v.heroi === 'zuri' ? CONCHA : OURO
  return [
    forma('M13.4 52C11 55 12 58.5 14 60.5C17 57.5 17.2 54 16 52Z', v.cabelo, 3),
    ...([[14.6, 48.6, 2.6], [14.6, 44, 3.2], [15.5, 39, 3.6], [17.5, 34, 3.7]] as const).map(([x, y, r]) => forma(bola(x, y, r, r * 0.93), v.cabelo, 3)),
    forma(bola(14.8, 51.6, 2.2, 1.4), laco, 2),
  ]
}

export function rosto(v: Visual): Forma[] {
  const p = v.pele
  return [
    forma('M22 24C22 18 26 16 31 16C37 16 40.4 19.5 40.4 25.5C40.4 32 37 36 32.5 37.2C27 36.6 22.5 32 22 24Z', p, 6),
    forma('M22.6 27C20 25.7 18.8 27.5 19.6 29.7C20.2 31.5 21.8 32 23.2 31Z', p, 2),
    risco('M21 28.2C21.8 28.2 22 29 21.6 29.8', p[1], 0.6),
    ...(v.materia === 'ilusao' && !v.heroi ? [
      // meia máscara de Carnaval por baixo dos olhos, para o olhar continuar livre
      forma('M23.8 22.8C28 20.6 36.5 20.6 41 22.8C42.2 28 39.8 31.4 36.8 31C35.2 30.7 34.4 29.9 33.4 30.6C29.5 33.2 24 31 23.8 22.8Z', CREME, 3),
      risco('M25 29.2C27 31.3 30 31 32.6 29.7M35.4 30C37.5 30.4 39.7 29 40.4 26.5', OURO[2], 0.7),
    ] : [chapa(bola(26.6, 31.2, 1.8, 1.1), '#ff5a4a', 0.26), chapa(bola(38, 31.2, 1.2, 1), '#ff5a4a', 0.26)]),
    risco('M34.2 30C35 30.5 35 31 34.2 31.3', p[1], 0.55),
    risco('M30.8 33.2C32.8 34.7 34.8 34.3 35.8 32.9', v.boca, 0.75),
    risco('M26.6 22.5C28.6 21.2 30.9 21.3 32 22.3M35.2 22.2C36.5 21.3 38 21.4 38.9 22.3', v.sobrancelha, 0.95),
    // Selma cobre só um lado, com meia máscara
    ...(v.heroi === 'selma' ? [forma('M33.6 22.8C36 20.8 39.5 20.6 41.8 21.8C42.6 27.5 40.6 31.8 37.2 31.5C34 30.6 33 26.5 33.6 22.8Z', CREME, 2)] : []),
    ...(v.heroi === 'zuri' ? [risco('M24.4 31L26.8 31.5M24.7 32.6L26.6 33M38 31.5L39.5 31', '#7fe6dc', 0.7)] : []),
  ]
}

const OLHOS = [[29.2, 2.35], [36.5, 1.9]] as const
export const olhos = (v: Visual): Forma[] => OLHOS.flatMap(([x, w]) => [
  chapa(bola(x, 27, w, 2.75), '#ffffff'),
  chapa(bola(x + 0.42, 27.1, w * 0.72, 2.45), v.iris[0]), chapa(bola(x + 0.42, 28.3, w * 0.52, 1.2), v.iris[1]),
  chapa(bola(x + 0.5, 27, w * 0.36, 1.35), TINTA),
  chapa(bola(x + 1, 25.9, 0.66), '#ffffff'), chapa(bola(x - 0.35, 28.5, 0.32), '#ffffff', 0.9),
  risco(`M${x - w - 0.3} 26.2C${x - w * 0.6} 23.7 ${x + w * 0.6} 23.5 ${x + w + 0.2} 25.7`, TINTA, 1),
])
export const olhosFechados = (): Forma[] => OLHOS.map(([x, w]) => risco(`M${x - w} 27.3C${x - w * 0.5} 28.9 ${x + w * 0.5} 28.9 ${x + w} 27.3`, TINTA, 0.95))

function franja(v: Visual): Forma[] {
  const c = v.cabelo
  if (v.penteado === 1) return [forma(cachos([[22, 23.4, 3], [24, 18.6, 3.9], [29, 16, 4.2], [34.6, 15.8, 4], [39.4, 18.8, 2.9]]), c, 4), risco('M22 18C22.5 16 24.5 15.8 25.5 16.8M27.5 14.8C28.5 13.3 30.5 13.5 31.3 14.8M33.5 14.5C34.5 13.2 36.3 13.5 37 14.7', c[4], 0.8, 0.8)]
  if (v.penteado === 2) return [forma('M21.6 30.5C18.6 22 20 13.4 30 12.5C38.5 12 42.2 17 41.2 24.8L38.6 20L36.2 22.8L33 18.8L30 22.6L27.4 19.4L25.2 24L24.2 30Z', c), risco('M25 15.8C28 14 32 13.8 35.5 15', c[4], 1, 0.75)]
  if (v.penteado === 0) return [forma('M21.4 38C17.8 27 19 13 30 12.5C38 12.2 41.8 16.5 41 24C38.4 22.4 36.4 20.2 35.2 17.6C32.5 21 28.5 22.6 26 22.8C24.4 27 25.4 33 24.2 38C23.4 39.5 22 39.5 21.4 38Z', c), risco('M25.5 15.7C28.5 14 32.5 13.9 35.5 15.2', c[4], 1.1, 0.75), risco('M22.4 24C21.8 28 22.2 32 22.6 36', c[1], 0.8)]
  return [forma('M21.5 30C18.5 22 20.5 13 30 12.6C38 12.3 41.8 16.5 41 24C39.5 22.5 38.6 20.6 38 18.8C35 21.6 30 22.6 26 21.8C24.6 24 24.4 27 23.6 30Z', c), risco('M26 15.5C29 14 33 14 36 15.5', c[4], 1.1, 0.75), risco('M29 14C27 16 25.5 18 25 20.5M34.5 14.5C34.5 16.5 34 18 33 20', c[1], 0.7)]
}

const concha = (x: number, y: number, k: number): Forma[] => [
  forma(`M${x - 3.2 * k} ${y + 1.5 * k}C${x - 5 * k} ${y - 4 * k} ${x - 2.5 * k} ${y - 7 * k} ${x} ${y - 7 * k}C${x + 2.5 * k} ${y - 7 * k} ${x + 5 * k} ${y - 4 * k} ${x + 3.2 * k} ${y + 1.5 * k}Z`, CONCHA, 4),
  risco(`M${x} ${y + k}L${x} ${y - 5 * k}M${x - 1.6 * k} ${y + k}L${x - 2.7 * k} ${y - 3.5 * k}M${x + 1.6 * k} ${y + k}L${x + 2.7 * k} ${y - 3.5 * k}`, CONCHA[2], 0.6),
]
const PALHA = rampaDe('#f2c55f')
const RAPOSA = rampaDe('#f08a3c')
const CARTOLA = rampaDe('#57507f')
/** Pena com a base em (x, y), inclinada e com a nervura. */
const pena = (x: number, y: number, px: number, py: number, cor: string): Forma[] => {
  const [dx, dy] = [px - x, py - y]
  const [nx, ny] = [-dy * 0.24, dx * 0.24]
  return [forma(`M${x} ${y}C${x + dx * 0.3 + nx} ${y + dy * 0.3 + ny} ${x + dx * 0.8 + nx} ${y + dy * 0.8 + ny} ${px} ${py}C${x + dx * 0.8 - nx} ${y + dy * 0.8 - ny} ${x + dx * 0.3 - nx} ${y + dy * 0.3 - ny} ${x} ${y}Z`, rampaDe(cor), 3), risco(`M${x} ${y}L${x + dx * 0.75} ${y + dy * 0.75}`, rampaDe(cor)[2], 0.6)]
}

/** Enfeite que vai atrás da cabeça. */
export function enfeiteDeTras(v: Visual): Forma[] {
  if (v.heroi === 'selma') return [...pena(29, 17, 16, 5, '#ffd05a'), ...pena(36, 17, 48, 5.5, '#ffd05a'), ...pena(30, 16, 24, -0.5, '#5fd8cf'), ...pena(35, 16, 41, 0, '#5fd8cf'), ...pena(32.5, 16, 32.5, -3, '#ff6fb5')]
  if (v.heroi) return []
  if (v.materia === 'invocacao') return [
    // orelhas de raposa, como as da criatura que ele chama
    forma('M20.5 19C18 13 17.5 7.5 18.8 3.5C24 5 28.5 9 30.5 14.5Z', RAPOSA, 4), forma('M22.2 14.5C20.8 11.5 20.5 9 20.9 7C23.5 8.5 25.8 10.8 27 13.2Z', CREME, 2, true),
    forma('M33 13.5C35 8.5 38.5 5 43 3.5C44.5 8 44 13.5 41.5 19Z', RAPOSA, 4), forma('M37 12.5C38.3 9.8 40 8 41.9 7C42.3 9.5 41.8 12 40.8 14.5Z', CREME, 2, true),
  ]
  if (v.materia === 'ilusao') return [...pena(23.5, 22, 13.5, 6.5, '#b57bff'), ...pena(23, 23, 9.5, 13, '#7fe6dc')]
  return []
}

const DO_HEROI: Record<HeroiId, () => Forma[]> = {
  quiteria: () => [
    forma('M22 22.5C15 21.5 13.5 25 14 28.5C17.5 27.5 20.5 27 23 26Z', RUBI, 3),
    forma('M20.8 25C18.5 14 23 9.5 31.5 9.5C40 9.8 43.2 15 41.6 22.5C35 17.5 27 18.5 20.8 25Z', RUBI),
    ...([[25, 16], [30.5, 12.6], [36.5, 14], [33, 16.8], [39.5, 18.3], [22.8, 21]] as const).map(([x, y]) => chapa(bola(x, y, 1), '#fff6df')),
    risco(bola(29.3, 27.2, 3.7, 3.6), OURO[2], 0.9), risco(bola(37, 27.2, 3, 3.5), OURO[2], 0.9), risco('M33 27L34 27M25.6 26.6L21.5 25.8', OURO[2], 0.9),
  ],
  zuri: () => [...concha(23.5, 17, 0.85), ...concha(39, 17, 0.8), ...concha(31.5, 15.3, 1.2), forma('M20.6 19C27 16 36 16 41.8 18.8L41.8 21.4C36 18.8 27 18.8 20.6 22Z', OURO, 2)],
  tico: () => [
    forma('M22 17.5C21.5 8 25.5 6 31.5 6C37.5 6 41.5 8.5 40.8 17.5Z', PALHA), forma('M21.9 13.5C27.5 11 35.5 11 40.9 13.5L40.9 17.5C35 15.5 28 15.5 21.9 17.8Z', RUBI, 2),
    forma('M12.5 20C20 13.5 42 13.5 50 19.5C43 23.5 21 24 12.5 20Z', PALHA, 3), risco('M16.5 19.8C24 17 38 17 45.5 19.3', PALHA[2], 0.6),
    forma('M18.2 9.6L13 6.5L15.5 11.5Z', AZUL, 2), forma('M17.2 9.5C16 4.5 19 1.8 22.8 2C26.5 2.2 27.3 5 26 8C23.5 11 19.5 11.5 17.2 9.5Z', AZUL, 3), forma('M26.6 4.2L30 5.2L26.7 6.4Z', FOGO, 1), chapa(bola(24.2, 4.6, 0.7), TINTA),
  ],
  icaro: () => [
    forma('M23 17.5L22 5C27 2.5 35.5 2.5 41 4.8L40.5 17.5Z', CARTOLA), forma('M22.7 13.2C28 10.7 35.5 10.7 40.7 13L40.6 17C35 15 28 15 22.9 17.4Z', FOGO, 2),
    forma('M16.5 19.5C24 13.8 39.5 13.8 47.5 19C40 22.8 24 23 16.5 19.5Z', CARTOLA, 3),
    forma('M31.5 -3C36.5 1.5 36 5.5 32.5 7C28 7 26.5 3.5 28.5 0.5C29.3 2 30.5 2 31.5 -3Z', FOGO, 3),
  ],
  selma: () => [forma('M20.8 19.5C27 15.8 36 15.8 41.8 19L41.8 22C36 19 27 19 20.6 22.8Z', OURO, 2), forma(bola(32, 17.6, 1.7), RUBI, 2)],
}

function enfeite(v: Visual): Forma[] {
  if (v.heroi) return DO_HEROI[v.heroi]()
  switch (v.materia) {
    // brasa presa no cabelo
    case 'elementos': return [forma('M22 18.5C20 15.5 21.5 12 24.8 10.5C24.4 13 27.6 14 26.8 17.5C25.6 20 23.4 20 22 18.5Z', FOGO, 3)]
    // elmo aberto, com a pedra de runa
    case 'runas': return [forma('M20.4 21.5C26.5 17 36.5 17 42 20.5L42 23.8C36.5 20.3 26.5 20.5 20.3 25.2Z', ACO, 2), forma('M20.6 21.5L17.5 25L18.8 31L22 32.5L23 24Z', ACO, 3), forma('M34.5 14.6L37.8 19.3L34.5 24L31.2 19.3Z', AZUL, 3)]
    // chapéu de ponta caída e óculos de laboratório
    case 'alquimia': return [
      forma('M21 19.5C22 11 18.5 6 11.5 3.8C15 0.8 20 0.5 25 2C34 4.5 39.5 11 41 19Z', v.traje), risco('M22 4.5C25 7 27 10 27.5 13', v.traje[1], 0.8),
      forma('M12.5 21.5C20 14.8 41 14.5 49 20.5C42 24.3 21 25 12.5 21.5Z', v.traje, 3), forma('M21 15.6C27 12.6 35 12.6 40.6 15.2L41 18.6C35 16 27 16 20.9 19Z', COURO, 2),
      ...([29, 36.4] as const).flatMap((x) => [forma(bola(x, 14.6, 3.3), OURO, 2), chapa(bola(x, 14.6, 2.1), '#5fb9d4'), chapa(bola(x - 0.6, 13.8, 0.8), '#ffffff', 0.9)]),
    ]
    // faixa com dente de criatura
    case 'invocacao': return [forma('M20.4 20.5C27 16.6 36 16.6 41.8 19.8L41.8 22.4C36 19.5 27 19.6 20.3 24Z', RUBI, 2), risco('M23 21L24.5 19.8M27 19.3L28.5 18.5M38 19L39.5 19.7', OURO[3], 0.8), forma('M33 18L37 18.2L35 24Z', CREME, 2), risco('M21 32.2L21 34.5', OURO[3], 1.5)]
    // presilha da máscara
    default: return [forma(bola(23.6, 22, 1.8), RUBI, 2), risco('M25 21.6C29 19.6 35.5 19.6 40.5 21.6', OURO[2], 0.9)]
  }
}

/** Onde a base da coroa fica em cada cabeça. */
function alturaDaCoroa(v: Visual) {
  if (v.heroi) return { quiteria: 11, zuri: 10, tico: 12.5, icaro: 13.5, selma: 17 }[v.heroi]
  return v.materia === 'alquimia' ? 8 : v.penteado === 1 ? 8.5 : v.penteado === 2 ? 11.5 : 13
}
function coroa(v: Visual): Forma[] {
  const y = alturaDaCoroa(v)
  return [
    forma(`M24.5 ${y + 2}L22.8 ${y - 6}L27.6 ${y - 2.6}L31 ${y - 8.5}L34.6 ${y - 2.6}L39.2 ${y - 6}L37.7 ${y + 2}C33.5 ${y + 0.4} 28.5 ${y + 0.4} 24.5 ${y + 2}Z`, OURO, 3),
    ...([[22.8, -6.3], [31, -8.9], [39.2, -6.3]] as const).map(([x, dy]) => forma(bola(x, y + dy, 1.1), OURO, 1)),
    forma(bola(31.1, y - 1.7, 1.4), RUBI, 1),
  ]
}

export const frente = (v: Visual): Forma[] => [...franja(v), ...enfeite(v), ...(v.mestre ? coroa(v) : [])]
