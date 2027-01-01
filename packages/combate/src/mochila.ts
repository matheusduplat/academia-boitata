/** Itens, melhorias e runas: vestir, vender e encaixar. */
import { pontuar } from './alunos.ts'
import { grupoAtual, type EstadoJogo } from './estado.ts'
import { feiticoDasRunas } from './feiticos.ts'
import { custoMelhoria, lendarioDe, melhorado, MELHORIA_MAXIMA, precoDe } from './itens.ts'
import type { Aluno, EspacosDeRuna, Item, Runa, TipoItem } from './tipos.ts'

const trocarAluno = (e: EstadoJogo, id: string, fn: (a: Aluno) => Aluno) => e.alunos.map((a) => (a.id === id ? fn(a) : a))

export function equipar(e: EstadoJogo, alunoId: string, itemId: string): EstadoJogo {
  const item = e.itens.find((i) => i.id === itemId)
  const aluno = e.alunos.find((a) => a.id === alunoId)
  if (!item || !aluno) return e
  const antigo = aluno.equipamentos[item.tipo]
  return {
    ...e,
    itens: [...e.itens.filter((i) => i.id !== itemId), ...(antigo ? [antigo] : [])],
    alunos: trocarAluno(e, alunoId, (a) => ({ ...a, equipamentos: { ...a.equipamentos, [item.tipo]: item } })),
  }
}

/** Passa um item em uso para outra pessoa; se ela já usa um do mesmo tipo, os dois trocam. */
export function passarItem(e: EstadoJogo, deId: string, paraId: string, tipo: TipoItem): EstadoJogo {
  const [de, para] = [deId, paraId].map((id) => e.alunos.find((a) => a.id === id))
  const item = de?.equipamentos[tipo]
  if (!de || !para || !item || de === para) return e
  const vestir = (a: Aluno, novo?: Item) => { const { [tipo]: _, ...resto } = a.equipamentos; return { ...a, equipamentos: novo ? { ...resto, [tipo]: novo } : resto } }
  return { ...e, alunos: e.alunos.map((a) => (a === de ? vestir(a, para.equipamentos[tipo]) : a === para ? vestir(a, item) : a)) }
}

export const ganhoAoEquipar = (a: Aluno, item: Item) => Math.round(pontuar(item.bonus) - pontuar(a.equipamentos[item.tipo]?.bonus ?? {}))

/** Quantos itens guardados melhorariam alguém do grupo. */
export const melhoriasNaMochila = (e: EstadoJogo) => e.itens.filter((i) => grupoAtual(e).some((a) => ganhoAoEquipar(a, i) > 0)).length

/**
 * Distribui os itens guardados onde dão o maior ganho de Poder de Combate, só entre quem está no grupo.
 * Com `achados`, mexe apenas neles e no que eles substituírem, sem tirar um lendário de quem o usa. Se o jogador prefere escolher, achado só
 * ocupa lugar vazio.
 */
export function equiparMelhores(e: EstadoJogo, achados?: string[]): EstadoJogo {
  const livres = achados && new Set(achados)
  let s = e
  for (;;) {
    let melhor: { aluno: string; item: string; ganho: number } | null = null
    for (const a of grupoAtual(s)) for (const i of s.itens) {
      if (livres && !livres.has(i.id)) continue
      const usa = a.equipamentos[i.tipo]
      if (achados && usa && (!e.equiparSozinho || lendarioDe(usa))) continue
      const ganho = ganhoAoEquipar(a, i)
      if (ganho > (melhor?.ganho ?? 0)) melhor = { aluno: a.id, item: i.id, ganho }
    }
    if (!melhor) return s
    const { aluno, item } = melhor
    const antigo = s.alunos.find((a) => a.id === aluno)!.equipamentos[s.itens.find((i) => i.id === item)!.tipo]
    if (antigo) livres?.add(antigo.id)
    s = equipar(s, melhor.aluno, melhor.item)
  }
}

export function vender(e: EstadoJogo, ids: string[]): EstadoJogo {
  const vendidos = e.itens.filter((i) => ids.includes(i.id) && !i.travado)
  return { ...e, itens: e.itens.filter((i) => !vendidos.includes(i)), ouro: e.ouro + vendidos.reduce((s, i) => s + precoDe(i), 0) }
}

/** Devolve os itens e cobra o que a venda pagou. Não acontece se o ouro já foi gasto. */
export function desfazerVenda(e: EstadoJogo, itens: Item[]): EstadoJogo {
  const total = itens.reduce((s, i) => s + precoDe(i), 0)
  if (e.ouro < total || itens.some((i) => e.itens.some((j) => j.id === i.id))) return e
  return { ...e, ouro: e.ouro - total, itens: [...e.itens, ...itens] }
}

export const travarItem = (e: EstadoJogo, id: string): EstadoJogo => ({ ...e, itens: e.itens.map((i) => (i.id === id ? { ...i, travado: !i.travado } : i)) })

/** Runas que ainda faltam para o aluno usar o feitiço, contando as que ele já tem encaixadas. */
export function runasQueFaltam(e: EstadoJogo, alunoId: string, feiticoId: string): Runa[] {
  const tem = { ...e.runas }
  for (const r of e.alunos.find((a) => a.id === alunoId)?.runas ?? []) if (r) tem[r]++
  return (feiticoId.split('+') as Runa[]).filter((r) => tem[r]-- <= 0)
}

/** Troca as runas do aluno pelas da receita; as antigas voltam para a mochila. Só vale para feitiço já descoberto. */
export function usarFeitico(e: EstadoJogo, alunoId: string, feiticoId: string): EstadoJogo {
  if (!e.descobertos.includes(feiticoId) || !e.alunos.some((a) => a.id === alunoId) || runasQueFaltam(e, alunoId, feiticoId).length) return e
  const vazio = ([0, 1, 2] as const).reduce((s, i) => encaixarRuna(s, alunoId, i, null), e)
  const cheio = (feiticoId.split('+') as Runa[]).reduce((s, r, i) => encaixarRuna(s, alunoId, i as 0 | 1 | 2, r), vazio)
  // As misturas do meio do caminho não contam como descoberta.
  return { ...cheio, descobertos: e.descobertos }
}

export function encaixarRuna(e: EstadoJogo, alunoId: string, espaco: 0 | 1 | 2, runa: Runa | null): EstadoJogo {
  const aluno = e.alunos.find((a) => a.id === alunoId)
  if (!aluno || (runa && e.runas[runa] <= 0)) return e
  const antiga = aluno.runas[espaco]
  const estoque = { ...e.runas }
  if (antiga) estoque[antiga]++
  if (runa) estoque[runa]--
  const runas = [...aluno.runas] as EspacosDeRuna
  runas[espaco] = runa
  const id = feiticoDasRunas(runas)?.feitico.id
  return {
    ...e, runas: estoque,
    alunos: trocarAluno(e, alunoId, (a) => ({ ...a, runas })),
    descobertos: id && !e.descobertos.includes(id) ? [...e.descobertos, id] : e.descobertos,
  }
}

export function melhorarEquipado(e: EstadoJogo, alunoId: string, tipo: TipoItem): EstadoJogo {
  const item = e.alunos.find((a) => a.id === alunoId)?.equipamentos[tipo]
  if (!item || (item.melhoria ?? 0) >= MELHORIA_MAXIMA || e.ouro < custoMelhoria(item)) return e
  return { ...e, ouro: e.ouro - custoMelhoria(item), alunos: trocarAluno(e, alunoId, (a) => ({ ...a, equipamentos: { ...a.equipamentos, [tipo]: melhorado(item) } })) }
}
