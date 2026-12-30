import { chanceDeVencer, grupoAtual, type EstadoJogo } from '@boitata/combate'
import { useMemo } from 'react'
import { useJogo } from './useJogo'

const ALTA = 0.8
const MEDIA = 0.35

export function lerChance(c: number) {
  if (c >= ALTA) return { nome: 'Alta', cor: '#8fe07a' }
  if (c >= MEDIA) return { nome: 'Média', cor: '#ffd35c' }
  return { nome: 'Baixa', cor: '#ff9d9d' }
}

/** Só o que muda o resultado de uma luta; experiência e ouro não entram, para não refazer a conta à toa. */
const marca = (e: EstadoJogo) => JSON.stringify([
  grupoAtual(e).map((a) => [a.id, a.nivel, a.mestre, a.runas, Object.values(a.equipamentos).map((i) => [i?.id, i?.melhoria])]),
  e.construcoes, e.derrotas, e.parada,
])

/** Chance de vencer cada andar pedido, com o grupo de agora. */
export function useChances(andares: number[]): number[] {
  const jogo = useJogo((s) => s.jogo)
  const chave = `${marca(jogo)}|${andares.join()}`
  return useMemo(() => andares.map((a) => chanceDeVencer(jogo, a)), [chave])
}
