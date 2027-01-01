import type { Atributos, EspecieInimigo, Materia, Runa } from './tipos.ts'

export interface Especie {
  nome: string
  base: Atributos
  resiste?: Runa
  fraco?: Runa
}

const a = (vida: number, poder: number, defesa: number, velocidade: number, critico = 5): Atributos =>
  ({ vida, poder, defesa, velocidade, critico, controle: 0 })

export const ESPECIES: Record<EspecieInimigo, Especie> = {
  rato: { nome: 'Rato de Fuligem', base: a(58, 10, 3, 95) },
  morcego: { nome: 'Morcego de Porão', base: a(44, 11, 2, 135, 12), fraco: 'vento' },
  vela: { nome: 'Vela Perdida', base: a(56, 15.5, 2, 80), resiste: 'fogo', fraco: 'agua' },
  caixote: { nome: 'Caixote Assombrado', base: a(125, 12, 16, 60), fraco: 'fogo' },
  zelador: { nome: 'Zelador Esquecido', base: a(230, 17, 8, 80), fraco: 'vida' },
  boitata: { nome: 'Boitatá', base: a(285, 19, 9, 95, 8), resiste: 'fogo', fraco: 'agua' },
  gato: { nome: 'Gato de Ladeira', base: a(44, 9.5, 3, 150, 14), fraco: 'agua' },
  lampiao: { nome: 'Lampião Errante', base: a(60, 15, 3, 100), resiste: 'fogo', fraco: 'agua' },
  cao: { nome: 'Cão da Meia-Noite', base: a(82, 13, 5, 130, 8), resiste: 'sombra', fraco: 'vida' },
  pedra: { nome: 'Golem de Calçada', base: a(120, 13, 18, 72), fraco: 'vento' },
  bonde: { nome: 'Bonde Fantasma', base: a(180, 12.5, 12, 100), fraco: 'vento' },
  mula: { nome: 'Mula sem Cabeça', base: a(255, 15.5, 9, 120, 10), resiste: 'fogo', fraco: 'vento' },
  siri: { nome: 'Siri de Muralha', base: a(112, 13, 17, 78), resiste: 'agua', fraco: 'fogo' },
  gaivota: { nome: 'Gaivota Náufraga', base: a(48, 9.5, 3, 145, 12), fraco: 'vento' },
  polvora: { nome: 'Barril de Pólvora', base: a(66, 14, 4, 85), resiste: 'fogo', fraco: 'agua' },
  sentinela: { nome: 'Sentinela Vazia', base: a(90, 11.5, 10, 98, 6), resiste: 'vida', fraco: 'sombra' },
  capitao: { nome: 'Capitão Náufrago', base: a(150, 11, 10, 98, 8), fraco: 'vida' },
  ipupiara: { nome: 'Ipupiara', base: a(265, 16.5, 11, 105, 8), resiste: 'agua', fraco: 'fogo' },
  'eco-runas': { nome: 'Eco da Muralha', base: a(1630, 80, 14, 85) },
  'eco-elementos': { nome: 'Eco da Tormenta', base: a(1580, 54, 8, 90) },
  'eco-invocacao': { nome: 'Eco do Chamado', base: a(2160, 82, 9, 95) },
  'eco-ilusao': { nome: 'Eco do Espelho', base: a(1540, 82, 6, 110) },
  'eco-alquimia': { nome: 'Eco do Veneno', base: a(1630, 110, 8, 90) },
}

export const ECO_DA_PROVA: Record<Materia, EspecieInimigo> = {
  runas: 'eco-runas', elementos: 'eco-elementos', alquimia: 'eco-alquimia', invocacao: 'eco-invocacao', ilusao: 'eco-ilusao',
}

export interface Ruina {
  nome: string
  chefe: string
  descanso: number
  recomendado: number[]
  inimigos: EspecieInimigo[][]
}

/** Andares de cada Ruína; a numeração segue sem recomeçar: o 11 é o primeiro da segunda. */
export const ANDARES_POR_RUINA = 10

const POROES: Ruina = {
  nome: 'Porões do Casarão',
  chefe: 'Boitatá',
  /** Depois deste andar o grupo descansa e recupera boa parte da vida. */
  descanso: 5,
  /** Poder do grupo sugerido por andar; estimado com scripts/recomendar.ts. */
  recomendado: [1150, 1200, 1200, 1250, 1300, 1400, 1700, 1800, 2200, 2500],
  inimigos: [
    ['rato', 'rato'],
    ['rato', 'morcego', 'rato'],
    ['rato', 'vela', 'rato'],
    ['morcego', 'caixote', 'morcego'],
    ['rato', 'zelador', 'rato'],
    ['vela', 'caixote', 'vela'],
    ['morcego', 'morcego', 'vela', 'morcego'],
    ['caixote', 'vela', 'caixote'],
    ['vela', 'caixote', 'morcego', 'vela'],
    ['boitata'],
  ],
}

const LADEIRAS: Ruina = {
  nome: 'Ladeiras Assombradas',
  chefe: 'Mula sem Cabeça',
  descanso: 5,
  recomendado: [1900, 2400, 2500, 2500, 2900, 3300, 3500, 3500, 3900, 3900],
  inimigos: [
    ['gato', 'gato'],
    ['gato', 'lampiao', 'gato'],
    ['cao', 'cao'],
    ['gato', 'pedra', 'gato'],
    ['lampiao', 'bonde', 'lampiao'],
    ['cao', 'lampiao', 'cao'],
    ['gato', 'gato', 'cao', 'gato'],
    ['pedra', 'lampiao', 'pedra'],
    ['cao', 'pedra', 'lampiao', 'gato'],
    ['mula'],
  ],
}

const FORTE: Ruina = {
  nome: 'Forte Esquecido',
  chefe: 'Ipupiara',
  descanso: 5,
  recomendado: [3600, 4500, 4500, 4900, 5400, 5400, 6200, 6200, 6400, 7100],
  inimigos: [
    ['gaivota', 'gaivota'],
    ['siri', 'gaivota', 'siri'],
    ['sentinela', 'sentinela'],
    ['gaivota', 'polvora', 'gaivota'],
    ['sentinela', 'capitao', 'sentinela'],
    ['siri', 'polvora', 'siri'],
    ['gaivota', 'gaivota', 'sentinela', 'gaivota'],
    ['sentinela', 'polvora', 'sentinela'],
    ['siri', 'sentinela', 'polvora', 'gaivota'],
    ['ipupiara'],
  ],
}

export const RUINAS: readonly Ruina[] = [POROES, LADEIRAS, FORTE]
export const ANDARES = RUINAS.length * ANDARES_POR_RUINA

/** Traduz o número corrido do andar para a Ruína e o andar dentro dela. */
export function localDo(andar: number) {
  const n = Math.max(1, Math.min(ANDARES, andar))
  const indice = Math.floor((n - 1) / ANDARES_POR_RUINA)
  const local = n - indice * ANDARES_POR_RUINA
  const ruina = RUINAS[indice]!
  return { ruina, indice, andar: local, chefe: local === ANDARES_POR_RUINA, descanso: local === ruina.descanso, inimigos: ruina.inimigos[local - 1]! }
}

/** A partir da segunda Ruína a subida é mais íngreme, e a terceira já começa um degrau acima. */
const alem = (andar: number, de: number) => Math.max(0, andar - de)
const noForte = (andar: number, degrau: number, passo: number) => (andar > 20 ? degrau + passo * (andar - 20) : 0)
export const vidaDoAndar = (andar: number) => 1 + 0.62 * (andar - 1) + alem(andar, 10) * 0.4 + noForte(andar, 7.5, 2.2)
export const poderDoAndar = (andar: number) => 1 + 0.38 * (andar - 1) + alem(andar, 10) * 0.15 + noForte(andar, 2.4, 1)
export const xpDoAndar = (andar: number) => 14 + 6 * andar + alem(andar, 10) * 24 + noForte(andar, 900, 120)
export const ouroDoAndar = (andar: number) => 8 + 4 * andar + noForte(andar, 30, 6)
