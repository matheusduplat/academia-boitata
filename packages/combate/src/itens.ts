import type { Sorte } from './sorte.ts'
import type { Atributos, Dom, Item, Raridade, TipoItem } from './tipos.ts'

export const TIPOS_ITEM: readonly TipoItem[] = ['cajado', 'manto', 'amuleto']
export const NOME_TIPO: Record<TipoItem, string> = { cajado: 'Cajado', manto: 'Manto', amuleto: 'Amuleto' }
export const NOME_RARIDADE: Record<Raridade, string> = { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário' }

const FORCA: Record<Raridade, number> = { comum: 1, incomum: 1.15, raro: 1.32, epico: 1.55, lendario: 1.85 }
/** Chance de cada raridade, em %, de um item achado em qualquer andar, no chefe e no Modo Soneca. */
export const CHANCE_RARIDADE: Record<Raridade, number> = { comum: 70, incomum: 20, raro: 7.5, epico: 2, lendario: 0.5 }
const NOMES: Record<TipoItem, string[]> = {
  cajado: ['Cajado de Jacarandá', 'Cajado de Pau-Brasil', 'Cajado Torto', 'Cajado do Zelador'],
  manto: ['Manto de Linho', 'Manto de Fuligem', 'Manto de Renda', 'Manto do Porão'],
  amuleto: ['Amuleto de Concha', 'Amuleto de Cobre', 'Fita Encantada', 'Amuleto de Brasa'],
}

/** Os lendários: nome e poder próprios. O poder vem do nome, e por isso não precisa ir no progresso salvo. */
export const LENDARIOS: Record<string, { tipo: TipoItem; dom: Dom; descricao: string }> = {
  'Cajado do Boitatá': { tipo: 'cajado', dom: 'brasa', descricao: 'Cada acerto tem 35% de chance de pôr fogo no alvo.' },
  'Cajado do Saci': { tipo: 'cajado', dom: 'pressa', descricao: '15% de chance de agir duas vezes seguidas.' },
  'Manto da Mula sem Cabeça': { tipo: 'manto', dom: 'folego', descricao: 'Uma vez por luta, em vez de cair, volta com um quarto da vida.' },
  'Manto do Ipupiara': { tipo: 'manto', dom: 'mare', descricao: 'Começa cada luta com um escudo de um quarto da vida.' },
  'Amuleto da Iara': { tipo: 'amuleto', dom: 'canto', descricao: 'A cada ação, cura um pouco quem está mais ferido.' },
  'Amuleto do Curupira': { tipo: 'amuleto', dom: 'trilha', descricao: '35% de chance de o feitiço já ficar pronto de novo.' },
}
const nomesLendarios = (tipo: TipoItem) => Object.keys(LENDARIOS).filter((n) => LENDARIOS[n]!.tipo === tipo)
export const lendarioDe = (item: Item) => (item.raridade === 'lendario' ? LENDARIOS[item.nome] : undefined)

export function raridadeDe(sorteio: number): Raridade {
  let resta = sorteio * 100
  for (const r of ['lendario', 'epico', 'raro', 'incomum'] as const) if ((resta -= CHANCE_RARIDADE[r]) < 0) return r
  return 'comum'
}

export function gerarItem(id: string, andar: number, sorte: Sorte): Item {
  const tipo = sorte.escolher(TIPOS_ITEM)
  const raridade = raridadeDe(sorte.proximo())
  const v = (base: number) => Math.round(base * FORCA[raridade] * sorte.entre(0.9, 1.1) * 10) / 10
  const bonus: Partial<Atributos> =
    tipo === 'cajado' ? { poder: v(1.5 + 0.8 * andar), critico: v(1 + 0.2 * andar) }
    : tipo === 'manto' ? { vida: v(10 + 5 * andar), defesa: v(1 + 0.5 * andar) }
    : { velocidade: v(2 + 0.6 * andar), controle: v(2 + 0.8 * andar) }
  const lendario = raridade === 'lendario'
  // O lendário já vem travado, para ninguém vender sem querer.
  return { id, nome: sorte.escolher(lendario ? nomesLendarios(tipo) : NOMES[tipo]), tipo, raridade, nivel: andar, bonus, ...(lendario && { travado: true }) }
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
