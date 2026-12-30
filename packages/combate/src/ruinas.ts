import type { Atributos, EspecieInimigo, Materia, Runa } from './tipos.ts'

export interface Especie {
  nome: string
  base: Atributos
  imune?: Runa
  fraco?: Runa
}

const a = (vida: number, poder: number, defesa: number, velocidade: number, critico = 5): Atributos =>
  ({ vida, poder, defesa, velocidade, critico, controle: 0 })

export const ESPECIES: Record<EspecieInimigo, Especie> = {
  rato: { nome: 'Rato de Fuligem', base: a(58, 10, 3, 95) },
  morcego: { nome: 'Morcego de Porão', base: a(44, 11, 2, 135, 12), fraco: 'vento' },
  vela: { nome: 'Vela Perdida', base: a(56, 17, 2, 80), imune: 'fogo', fraco: 'agua' },
  caixote: { nome: 'Caixote Assombrado', base: a(125, 12, 16, 60), fraco: 'fogo' },
  zelador: { nome: 'Zelador Esquecido', base: a(260, 17, 8, 80), fraco: 'vida' },
  boitata: { nome: 'Boitatá', base: a(500, 25, 9, 95, 8), imune: 'fogo', fraco: 'agua' },
  'eco-runas': { nome: 'Eco da Muralha', base: a(640, 46, 14, 85) },
  'eco-elementos': { nome: 'Eco da Tormenta', base: a(720, 32, 8, 90) },
  'eco-invocacao': { nome: 'Eco do Chamado', base: a(980, 48, 9, 95) },
  'eco-ilusao': { nome: 'Eco do Espelho', base: a(700, 48, 6, 110) },
  'eco-alquimia': { nome: 'Eco do Veneno', base: a(640, 62, 8, 90) },
}

export const ECO_DA_PROVA: Record<Materia, EspecieInimigo> = {
  runas: 'eco-runas', elementos: 'eco-elementos', alquimia: 'eco-alquimia', invocacao: 'eco-invocacao', ilusao: 'eco-ilusao',
}

export const RUINA = {
  nome: 'Porões do Casarão',
  andares: 10,
  /** Depois deste andar o grupo descansa e recupera boa parte da vida. */
  descanso: 5,
  /** Poder do grupo sugerido por andar; estimado com scripts/recomendar.ts. */
  recomendado: [1150, 1200, 1200, 1250, 1300, 1400, 1700, 1800, 2100, 2900],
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
  ] satisfies EspecieInimigo[][] as EspecieInimigo[][],
}

export const vidaDoAndar = (andar: number) => 1 + 0.62 * (andar - 1)
export const poderDoAndar = (andar: number) => 1 + 0.38 * (andar - 1)
export const xpDoAndar = (andar: number) => 14 + 6 * andar
export const ouroDoAndar = (andar: number) => 8 + 4 * andar
