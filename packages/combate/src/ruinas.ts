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
  vela: { nome: 'Vela Perdida', base: a(56, 17, 2, 80), resiste: 'fogo', fraco: 'agua' },
  caixote: { nome: 'Caixote Assombrado', base: a(125, 12, 16, 60), fraco: 'fogo' },
  zelador: { nome: 'Zelador Esquecido', base: a(230, 17, 8, 80), fraco: 'vida' },
  boitata: { nome: 'Boitatá', base: a(430, 26, 9, 95, 8), resiste: 'fogo', fraco: 'agua' },
  gato: { nome: 'Gato de Ladeira', base: a(44, 12, 3, 150, 14), fraco: 'agua' },
  lampiao: { nome: 'Lampião Errante', base: a(60, 17, 3, 100), resiste: 'fogo', fraco: 'agua' },
  cao: { nome: 'Cão da Meia-Noite', base: a(82, 13, 5, 130, 8), resiste: 'sombra', fraco: 'vida' },
  pedra: { nome: 'Golem de Calçada', base: a(120, 13, 18, 72), fraco: 'vento' },
  bonde: { nome: 'Bonde Fantasma', base: a(240, 15, 12, 100), fraco: 'vento' },
  mula: { nome: 'Mula sem Cabeça', base: a(440, 23, 9, 120, 10), resiste: 'fogo', fraco: 'vento' },
  'eco-runas': { nome: 'Eco da Muralha', base: a(740, 47, 14, 85) },
  'eco-elementos': { nome: 'Eco da Tormenta', base: a(720, 32, 8, 90) },
  'eco-invocacao': { nome: 'Eco do Chamado', base: a(980, 48, 9, 95) },
  'eco-ilusao': { nome: 'Eco do Espelho', base: a(700, 48, 6, 110) },
  'eco-alquimia': { nome: 'Eco do Veneno', base: a(740, 65, 8, 90) },
}

export const ECO_DA_PROVA: Record<Materia, EspecieInimigo> = {
  runas: 'eco-runas', elementos: 'eco-elementos', alquimia: 'eco-alquimia', invocacao: 'eco-invocacao', ilusao: 'eco-ilusao',
}

export interface Ruina {
  nome: string
  /** Como se fala do lugar no meio de uma frase. */
  lugar: string
  chefe: string
  descanso: number
  recomendado: number[]
  inimigos: EspecieInimigo[][]
}

/** Andares de cada Ruína; a numeração segue sem recomeçar: o 11 é o primeiro da segunda. */
export const ANDARES_POR_RUINA = 10

const POROES: Ruina = {
  nome: 'Porões do Casarão',
  lugar: 'o porão',
  chefe: 'Boitatá',
  /** Depois deste andar o grupo descansa e recupera boa parte da vida. */
  descanso: 5,
  /** Poder do grupo sugerido por andar; estimado com scripts/recomendar.ts. */
  recomendado: [1150, 1200, 1200, 1250, 1300, 1400, 1700, 1800, 2300, 3100],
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
  lugar: 'a ladeira',
  chefe: 'Mula sem Cabeça',
  descanso: 5,
  recomendado: [2200, 2500, 2600, 2800, 3300, 3400, 3700, 3700, 4100, 5200],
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

export const RUINAS: readonly Ruina[] = [POROES, LADEIRAS]
export const ANDARES = RUINAS.length * ANDARES_POR_RUINA

/** Traduz o número corrido do andar para a Ruína e o andar dentro dela. */
export function localDo(andar: number) {
  const n = Math.max(1, Math.min(ANDARES, andar))
  const indice = Math.floor((n - 1) / ANDARES_POR_RUINA)
  const local = n - indice * ANDARES_POR_RUINA
  const ruina = RUINAS[indice]!
  return { ruina, indice, andar: local, chefe: local === ANDARES_POR_RUINA, descanso: local === ruina.descanso, inimigos: ruina.inimigos[local - 1]! }
}

/** A partir da segunda Ruína a subida é mais íngreme. */
export const vidaDoAndar = (andar: number) => 1 + 0.62 * (andar - 1) + Math.max(0, andar - 10) * 0.5
export const poderDoAndar = (andar: number) => 1 + 0.38 * (andar - 1) + Math.max(0, andar - 10) * 0.2
export const xpDoAndar = (andar: number) => 14 + 6 * andar + Math.max(0, andar - 10) * 24
export const ouroDoAndar = (andar: number) => 8 + 4 * andar
