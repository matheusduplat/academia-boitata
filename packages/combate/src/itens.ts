import { ATRIBUTOS, pontuar } from './alunos.ts'
import type { Sorte } from './sorte.ts'
import type { Atributo, Atributos, Dom, Item, Raridade, TipoItem } from './tipos.ts'

export const TIPOS_ITEM: readonly TipoItem[] = ['cajado', 'manto', 'amuleto']
export const NOME_TIPO: Record<TipoItem, string> = { cajado: 'Cajado', manto: 'Manto', amuleto: 'Amuleto' }
export const NOME_RARIDADE: Record<Raridade, string> = { comum: 'Comum', incomum: 'Incomum', raro: 'Raro', epico: 'Épico', lendario: 'Lendário' }

const FORCA: Record<Raridade, number> = { comum: 1, incomum: 1.15, raro: 1.32, epico: 1.55, lendario: 1.85 }
/** Chance de cada raridade, em %, de um item achado em qualquer andar, no chefe e no Modo Soneca. */
export const CHANCE_RARIDADE: Record<Raridade, number> = { comum: 70, incomum: 20, raro: 7.5, epico: 2, lendario: 0.5 }
/**
 * O jeito de cada item: quanto ele dá do segundo atributo do tipo (crítico, defesa ou controle).
 * O primeiro (poder, vida ou velocidade) compensa, e os quatro do mesmo tipo valem igual no Poder de Combate. A média é 1, para o jogo não ficar mais fácil nem mais difícil.
 */
export const JEITO: Record<TipoItem, Record<string, number>> = {
  cajado: { 'Cajado de Jacarandá': 0.5, 'Cajado de Pau-Brasil': 0.75, 'Cajado Torto': 1.5, 'Cajado do Zelador': 1.25 },
  manto: { 'Manto de Linho': 0.8, 'Manto de Fuligem': 0.9, 'Manto de Renda': 1.2, 'Manto do Porão': 1.1 },
  // Velocidade decide muita luta: com diferença maior, um amuleto venceria sempre e outro nunca.
  amuleto: { 'Amuleto de Concha': 1.08, 'Amuleto de Cobre': 1.04, 'Fita Encantada': 0.92, 'Amuleto de Brasa': 0.96 },
}

/** Chance, em %, de o item trazer um atributo extra. O lendário traz sempre dois. */
export const CHANCE_EXTRA: Record<Raridade, number> = { comum: 10, incomum: 25, raro: 50, epico: 75, lendario: 100 }
/** O extra que mais aparece em cada item. Nos outros sorteios, e nos lendários, vale qualquer atributo que o tipo não dá. */
export const EXTRA_PREFERIDO: Record<string, Atributo> = {
  'Cajado de Jacarandá': 'defesa', 'Cajado de Pau-Brasil': 'vida', 'Cajado Torto': 'velocidade', 'Cajado do Zelador': 'controle',
  'Manto de Linho': 'controle', 'Manto de Fuligem': 'critico', 'Manto de Renda': 'velocidade', 'Manto do Porão': 'poder',
  'Amuleto de Concha': 'vida', 'Amuleto de Cobre': 'defesa', 'Fita Encantada': 'critico', 'Amuleto de Brasa': 'poder',
}
const CHANCE_PREFERIDO = 0.6
/** O extra é uma parte do que daria um item feito para aquele atributo. */
const PARTE_DO_EXTRA = 0.3
const DO_TIPO: Record<TipoItem, [Atributo, Atributo]> = { cajado: ['poder', 'critico'], manto: ['vida', 'defesa'], amuleto: ['velocidade', 'controle'] }
const baseDe = (andar: number): Atributos => ({ poder: 1.5 + 0.8 * andar, critico: 1 + 0.2 * andar, vida: 10 + 5 * andar, defesa: 1 + 0.5 * andar, velocidade: 2 + 0.6 * andar, controle: 2 + 0.8 * andar })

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
  const base = baseDe(andar)
  const [um, dois] = DO_TIPO[tipo]
  const [sorte1, sorte2] = [sorte.entre(0.9, 1.1), sorte.entre(0.9, 1.1)]
  const lendario = raridade === 'lendario'
  const nome = sorte.escolher(lendario ? nomesLendarios(tipo) : Object.keys(JEITO[tipo]))
  const jeito = JEITO[tipo][nome] ?? 1
  const v = (base: number) => Math.round(base * FORCA[raridade] * 10) / 10
  const bonus: Partial<Atributos> = {
    [um]: v(base[um] * sorte1 * (1 + (1 - jeito) * pontuar({ [dois]: base[dois] }) / pontuar({ [um]: base[um] }))),
    [dois]: v(base[dois] * sorte2 * jeito),
  }
  for (let n = lendario ? 2 : 1; n > 0 && sorte.chance(CHANCE_EXTRA[raridade] / 100); n--) {
    const preferido = EXTRA_PREFERIDO[nome]
    const extra = preferido && sorte.chance(CHANCE_PREFERIDO) ? preferido : sorte.escolher(ATRIBUTOS.filter((a) => !(a in bonus)))
    bonus[extra] = v(base[extra] * sorte.entre(0.9, 1.1) * PARTE_DO_EXTRA)
  }
  // O lendário já vem travado, para ninguém vender sem querer.
  return { id, nome, tipo, raridade, nivel: andar, bonus, ...(lendario && { travado: true }) }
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

/** O máximo que um item deste nível, raridade e melhoria dá de um atributo. */
export const maximoDoItem = (item: Item, a: Atributo) => baseDe(item.nivel)[a] * FORCA[item.raridade] * 1.1 * 1.6 * (1 + PASSO_MELHORIA * (item.melhoria ?? 0)) + 0.1
