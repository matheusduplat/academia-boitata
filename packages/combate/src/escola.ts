import type { EstadoJogo } from './estado.ts'
import type { Runa } from './tipos.ts'

export type Construcao = 'biblioteca' | 'laboratorio' | 'enfermaria'
export type Construcoes = Record<Construcao, number>

export const ESCOLA_VAZIA: Construcoes = { biblioteca: 0, laboratorio: 0, enfermaria: 0 }
export const NIVEL_MAXIMO_CONSTRUCAO = 5
const CUSTOS = [90, 220, 450, 800, 1300]

export const CONSTRUCOES: Record<Construcao, { nome: string; resumo: string; sobre: string; medida: string; valor: (nivel: number) => string }> = {
  biblioteca: {
    nome: 'Biblioteca', resumo: 'Alunos e professores sobem de nível mais rápido.', sobre: 'Quem lê mais aprende mais rápido: todo o grupo ganha mais experiência em cada luta e sobe de nível antes.',
    medida: 'Experiência a mais', valor: (n) => `+${n * 6}%`,
  },
  laboratorio: {
    nome: 'Laboratório', resumo: 'Os feitiços falham menos nos andares fundos.', sobre: 'A corrupção sobe a cada andar e, quando passa do Controle de alguém, faz os feitiços falharem. O Laboratório deixa essa subida mais lenta.',
    medida: 'Corrupção mais lenta', valor: (n) => `${n * 7}%`,
  },
  enfermaria: {
    nome: 'Enfermaria', resumo: 'O grupo recupera mais vida entre os andares.', sobre: 'Entre um andar e outro, quem está de pé recupera parte da vida. A Enfermaria aumenta essa parte, e o grupo chega mais inteiro à próxima luta.',
    medida: 'Vida recuperada a mais', valor: (n) => `+${n * 2}%`,
  },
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
