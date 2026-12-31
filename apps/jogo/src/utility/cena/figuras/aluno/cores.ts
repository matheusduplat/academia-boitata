import type { HeroiId, Materia } from '@boitata/combate'
import { aparencia, corDaCapa, trajeDe } from '@/utility/enumsAndObject/visual'
import { mistura, rampaDe, rampaEntre, type Rampa } from './pincel'

export const OURO: Rampa = ['#4a2022', '#96501f', '#d18f2c', '#ffcf5c', '#fff4b5']
export const COURO: Rampa = ['#22111c', '#40211f', '#633626', '#8c5434', '#b97e4c']
export const ACO: Rampa = ['#1b2238', '#475878', '#7f95ad', '#c3d4dd', '#f7fcfc']
export const CREME: Rampa = ['#5b3038', '#b0795f', '#dfb48a', '#ffe6bf', '#fffbe8']
export const FOGO: Rampa = ['#7a1420', '#d9381e', '#ff7a24', '#ffc33d', '#fff6b0']
export const AZUL: Rampa = ['#101c4a', '#1f3a8a', '#2f66c8', '#5ba4f2', '#b5e2ff']
export const RUBI: Rampa = ['#3f0d20', '#7d1626', '#b3262e', '#e0503f', '#ff9a7a']
export const CONCHA: Rampa = ['#5a2338', '#b05660', '#ea8d80', '#ffc0a8', '#fff0e2']
export const VIDRO: Rampa = ['#1d3f47', '#5a97a0', '#9fd6d2', '#dff6ee', '#ffffff']

/** O que muda de um aluno para outro. */
export interface Visual {
  materia: Materia
  heroi: HeroiId | null
  mestre: boolean
  penteado: number
  pele: Rampa
  cabelo: Rampa
  sobrancelha: string
  boca: string
  iris: readonly [string, string]
  traje: Rampa
  capa: Rampa
  calca: Rampa
  /** Barra da roupa. */
  friso: string
}

const IRIS: Record<Materia, readonly [string, string]> = {
  runas: ['#17458f', '#5fb6ff'], elementos: ['#8a1f1f', '#ff8d3c'], alquimia: ['#1f5c22', '#7fd04a'], invocacao: ['#6e430f', '#f0b23c'], ilusao: ['#44208a', '#b48aff'],
}

export function visualDe({ id, nome, materia, mestre }: { id: string; nome: string; materia: Materia; mestre?: boolean }): Visual {
  const { pele, cabelo, mecha, penteado } = aparencia(id, nome)
  const [claro, escuro, calca] = trajeDe(id, materia)
  const cor = corDaCapa(id, materia)
  return {
    materia, mestre: !!mestre, penteado, heroi: id.startsWith('heroi-') ? (id.slice(6) as HeroiId) : null,
    pele: [mistura(pele, '#240a1c', 0.76), mistura(pele, '#5a1a34', 0.5), mistura(pele, '#7a2b3c', 0.27), pele, mistura(pele, '#ffeccb', 0.38)],
    cabelo: [mistura(cabelo, '#080410', 0.6), mistura(cabelo, '#080410', 0.25), mistura(cabelo, mecha, 0.2), mistura(cabelo, mecha, 0.85), mistura(mecha, '#ffe9c8', 0.32)],
    sobrancelha: mistura(cabelo, '#080410', 0.2), boca: mistura(pele, '#5a0f28', 0.66), iris: IRIS[materia],
    traje: rampaEntre(claro, escuro), capa: rampaDe(id === 'heroi-selma' ? '#ffbe3d' : mistura(cor, escuro, id.startsWith('heroi-') ? 0.1 : 0.3)), calca: rampaDe(calca), friso: mestre ? '#ffd76a' : cor,
  }
}
