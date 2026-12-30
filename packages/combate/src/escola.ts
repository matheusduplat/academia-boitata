import type { EstadoJogo } from './estado.ts'
import type { Runa } from './tipos.ts'

export type Construcao = 'biblioteca' | 'laboratorio' | 'enfermaria'
export type Construcoes = Record<Construcao, number>

export const ESCOLA_VAZIA: Construcoes = { biblioteca: 0, laboratorio: 0, enfermaria: 0 }
export const NIVEL_MAXIMO_CONSTRUCAO = 5
const CUSTOS = [90, 220, 450, 800, 1300]

export const CONSTRUCOES: Record<Construcao, { nome: string; efeito: (nivel: number) => string }> = {
  biblioteca: { nome: 'Biblioteca', efeito: (n) => `+${n * 6}% de experiência nas ruínas` },
  laboratorio: { nome: 'Laboratório', efeito: (n) => `A corrupção sobe ${n * 7}% mais devagar` },
  enfermaria: { nome: 'Enfermaria', efeito: (n) => `O grupo recupera mais ${n * 2}% da vida entre os andares` },
}

export const efeitoDaEscola = (c: Construcoes) => ({
  xp: 1 + c.biblioteca * 0.06,
  corrupcao: 1 - c.laboratorio * 0.07,
  recuperacao: c.enfermaria * 0.02,
})

/** Custo do próximo nível; null quando já está no máximo. */
export const custoConstrucao = (e: EstadoJogo, c: Construcao) => CUSTOS[e.construcoes[c]] ?? null

export function construir(e: EstadoJogo, c: Construcao): EstadoJogo {
  const custo = custoConstrucao(e, c)
  if (custo === null || e.ouro < custo) return e
  return { ...e, ouro: e.ouro - custo, construcoes: { ...e.construcoes, [c]: e.construcoes[c] + 1 } }
}

/** Cada compra encarece um pouco a próxima; a Sombra só aparece depois do andar 4. */
export const runaDisponivel = (e: EstadoJogo, r: Runa) => r !== 'sombra' || e.maiorAndar >= 4
export const custoRuna = (e: EstadoJogo, r: Runa) => Math.round((r === 'sombra' ? 110 : 70) * Math.min(3, 1 + e.runasCompradas * 0.12))

export function comprarRuna(e: EstadoJogo, r: Runa): EstadoJogo {
  const custo = custoRuna(e, r)
  if (!runaDisponivel(e, r) || e.ouro < custo) return e
  return { ...e, ouro: e.ouro - custo, runasCompradas: e.runasCompradas + 1, runas: { ...e.runas, [r]: e.runas[r] + 1 } }
}
