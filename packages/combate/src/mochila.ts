/** Itens, melhorias e runas: vestir, vender e encaixar. */
import { pontuar } from './alunos.ts'
import { grupoAtual, type EstadoJogo } from './estado.ts'
import { feiticoDasRunas } from './feiticos.ts'
import { custoMelhoria, melhorado, MELHORIA_MAXIMA, precoDe } from './itens.ts'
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

export const ganhoAoEquipar = (a: Aluno, item: Item) => Math.round(pontuar(item.bonus) - pontuar(a.equipamentos[item.tipo]?.bonus ?? {}))

/** Quantos itens guardados melhorariam alguém do grupo. */
export const melhoriasNaMochila = (e: EstadoJogo) => e.itens.filter((i) => grupoAtual(e).some((a) => ganhoAoEquipar(a, i) > 0)).length

/**
 * Distribui os itens guardados onde dão o maior ganho de Poder de Combate, só entre quem está no grupo.
 * Com `achados`, mexe apenas neles e no que eles substituírem, sem desfazer escolhas do jogador.
 */
export function equiparMelhores(e: EstadoJogo, achados?: string[]): EstadoJogo {
  const livres = achados && new Set(achados)
  let s = e
  for (;;) {
    let melhor: { aluno: string; item: string; ganho: number } | null = null
    for (const a of grupoAtual(s)) for (const i of s.itens) {
      if (livres && !livres.has(i.id)) continue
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
  const vendidos = e.itens.filter((i) => ids.includes(i.id))
  return { ...e, itens: e.itens.filter((i) => !ids.includes(i.id)), ouro: e.ouro + vendidos.reduce((s, i) => s + precoDe(i), 0) }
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
