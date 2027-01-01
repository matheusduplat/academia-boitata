/** O que o servidor confere antes de guardar uma partida que veio do navegador. */
import { ATRIBUTOS, MATERIAS, NIVEL_MAXIMO } from './alunos.ts'
import { ESCOLA_VAZIA } from './escola.ts'
import { partidaCompleta, partidaValida, type EstadoJogo } from './estado.ts'
import { maximoDoItem, MELHORIA_MAXIMA, precoDe } from './itens.ts'
import { ANDARES, ouroDoAndar } from './ruinas.ts'
import type { Item } from './tipos.ts'

/** O navegador para de caber antes destes itens todos. */
const LIMITE = { alunos: 200, itens: 60_000, texto: 64, lista: 500, ouro: 1e9, runas: 1e6 }
/** Folga sobre o melhor item possível: itens antigos seguem contas que já mudaram. */
const FOLGA_DO_ITEM = 2

export const itensDe = (e: EstadoJogo): Item[] => [...e.itens, ...e.alunos.flatMap((a) => Object.values(a.equipamentos).filter((i) => !!i))]

const itemPossivel = (i: Item) => i.nivel >= 1 && i.nivel <= ANDARES && Number.isInteger(i.melhoria ?? 0) && (i.melhoria ?? 0) >= 0 && (i.melhoria ?? 0) <= MELHORIA_MAXIMA && typeof (i.travado ?? false) === 'boolean'
  && ATRIBUTOS.every((a) => (i.bonus[a] ?? 0) <= maximoDoItem(i, a) * FOLGA_DO_ITEM) && Object.keys(i.bonus).every((a) => (ATRIBUTOS as readonly string[]).includes(a))

/** Diz por que a partida não pode existir, ou null se pode. Só recusa o impossível: uma recusa errada tiraria o progresso de quem joga direito. */
export function porQueNaoPode(x: unknown): string | null {
  if (!partidaValida(x) || !partidaCompleta(x as EstadoJogo)) return 'formato'
  const e = x as EstadoJogo
  const itens = itensDe(e)
  const curto = (t: string) => t.length > 0 && t.length <= LIMITE.texto
  if (e.alunos.length > LIMITE.alunos || itens.length > LIMITE.itens || e.descobertos.length > LIMITE.lista || e.metas.length > LIMITE.lista) return 'tamanho'
  if (![...e.alunos, ...itens].every((c) => curto(c.id) && curto(c.nome)) || ![...e.descobertos, ...e.metas].every(curto)) return 'textos'
  if (new Set(itens.map((i) => i.id)).size !== itens.length) return 'item repetido'
  // O banco não guarda letras quebradas nem o caractere zero.
  if (/\\u0000|\\ud[89a-f][0-9a-f]{2}/i.test(JSON.stringify(e))) return 'textos'
  if (!Number.isInteger(e.maiorAndar) || e.maiorAndar > ANDARES || e.parada > ANDARES) return 'andar'
  if (e.ouro > LIMITE.ouro || Object.values(e.runas).some((n) => n > LIMITE.runas)) return 'quantidade'
  if (!e.alunos.every((a) => Number.isInteger(a.nivel) && a.nivel <= NIVEL_MAXIMO && ATRIBUTOS.every((t) => a.talento[t] <= 2) && MATERIAS.includes(a.materia))) return 'aluno'
  const professores = e.alunos.flatMap((a) => a.heroi ?? [])
  if (new Set(professores).size !== professores.length) return 'professor repetido'
  if (Object.keys(e.construcoes).length !== Object.keys(ESCOLA_VAZIA).length) return 'obras'
  return itens.every(itemPossivel) ? null : 'item'
}

/** Nenhuma luta acaba mais rápido do que isto, em segundos. */
const LUTA_MINIMA = 2
/** Sobra para prêmios de metas e para o relógio. */
const SOBRA = { andares: 3, ouro: 5_000 }

/** Ganho rápido demais para o tempo que passou. Não recusa: só marca a partida, para alguém olhar. */
export function ritmoEstranho(antes: EstadoJogo, depois: EstadoJogo, segundos: number): string | null {
  const lutas = Math.max(0, segundos) / LUTA_MINIMA
  if (depois.maiorAndar - antes.maiorAndar > lutas + SOBRA.andares) return 'andares'
  const vendidos = itensDe(antes).reduce((s, i) => s + precoDe(i), 0)
  // O melhor prêmio de um andar é quatro vezes o comum, e ainda pode ser vendido o que caiu nele.
  const maximo = antes.ouro + vendidos + SOBRA.ouro + lutas * ouroDoAndar(Math.max(1, depois.maiorAndar)) * 12
  return depois.ouro > maximo ? 'ouro' : null
}
