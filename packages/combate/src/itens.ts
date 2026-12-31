import type { Sorte } from './sorte.ts'
import type { Atributos, Item, Raridade, TipoItem } from './tipos.ts'

export const TIPOS_ITEM: readonly TipoItem[] = ['cajado', 'manto', 'amuleto']
export const NOME_TIPO: Record<TipoItem, string> = { cajado: 'Cajado', manto: 'Manto', amuleto: 'Amuleto' }
export const NOME_RARIDADE: Record<Raridade, string> = { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico' }

const FORCA: Record<Raridade, number> = { comum: 1, incomum: 1.25, raro: 1.6, epico: 2.1 }
const NOMES: Record<TipoItem, string[]> = {
  cajado: ['Cajado de Jacarandá', 'Cajado de Pau-Brasil', 'Cajado Torto', 'Cajado do Zelador'],
  manto: ['Manto de Linho', 'Manto de Fuligem', 'Manto de Renda', 'Manto do Porão'],
  amuleto: ['Amuleto de Concha', 'Amuleto de Cobre', 'Fita Encantada', 'Amuleto de Brasa'],
}

export function gerarItem(id: string, andar: number, sorte: Sorte, chefe = false): Item {
  const tipo = sorte.escolher(TIPOS_ITEM)
  // O chefe fica sempre à frente de uma luta comum do mesmo andar.
  const r = sorte.proximo() - (chefe ? Math.max(0.25, andar * 0.01 + 0.1) : andar * 0.01)
  const raridade: Raridade = r < 0.03 ? 'epico' : r < 0.15 ? 'raro' : r < 0.45 ? 'incomum' : 'comum'
  const v = (base: number) => Math.round(base * FORCA[raridade] * sorte.entre(0.9, 1.1) * 10) / 10
  const bonus: Partial<Atributos> =
    tipo === 'cajado' ? { poder: v(1.5 + 0.8 * andar), critico: v(1 + 0.2 * andar) }
    : tipo === 'manto' ? { vida: v(10 + 5 * andar), defesa: v(1 + 0.5 * andar) }
    : { velocidade: v(2 + 0.6 * andar), controle: v(2 + 0.8 * andar) }
  return { id, nome: sorte.escolher(NOMES[tipo]), tipo, raridade, nivel: andar, bonus }
}

export const MELHORIA_MAXIMA = 5
const PASSO_MELHORIA = 0.12
export const custoMelhoria = (item: Item) => Math.round((18 + 9 * item.nivel) * FORCA[item.raridade] * (1 + (item.melhoria ?? 0) * 0.7))

export function melhorado(item: Item): Item {
  const melhoria = (item.melhoria ?? 0) + 1
  if (melhoria > MELHORIA_MAXIMA) return item
  const original = item.original ?? item.bonus
  const bonus = Object.fromEntries(Object.entries(original).map(([k, v]) => [k, Math.round(v * (1 + PASSO_MELHORIA * melhoria) * 10) / 10]))
  return { ...item, melhoria, original, bonus }
}

/** Venda devolve metade do que foi gasto em melhorias, para trocar de item não doer tanto. */
export function precoDe(item: Item) {
  let gasto = 0
  for (let m = 0; m < (item.melhoria ?? 0); m++) gasto += custoMelhoria({ ...item, melhoria: m })
  return Math.round((6 + 3 * item.nivel) * FORCA[item.raridade] ** 2 + gasto / 2)
}
