/** Quem luta: matrícula, reserva e trocas. */
import { ANDAR_DA_MATERIA, criarAluno, poderDeCombate } from './alunos.ts'
import { grupoAtual, sortear, TAMANHO_GRUPO, type EstadoJogo } from './estado.ts'
import { TIPOS_ITEM } from './itens.ts'
import { ganhoAoEquipar } from './mochila.ts'
import type { Aluno } from './tipos.ts'

export const MAXIMO_ALUNOS = 8

export function alternarNoGrupo(e: EstadoJogo, alunoId: string): EstadoJogo {
  if (e.grupo.includes(alunoId)) return e.grupo.length > 1 ? { ...e, grupo: e.grupo.filter((i) => i !== alunoId) } : e
  return e.grupo.length < TAMANHO_GRUPO ? { ...e, grupo: [...e.grupo, alunoId] } : e
}

/**
 * Troca dois alunos de lugar. Entre o grupo e a reserva, quem entra também fica com os
 * equipamentos de quem sai que forem melhores que os seus. Dentro do grupo, só muda a ordem.
 */
export function trocarNoGrupo(e: EstadoJogo, idA: string, idB: string): EstadoJogo {
  const [i, j] = [e.grupo.indexOf(idA), e.grupo.indexOf(idB)]
  if (idA === idB || (i < 0 && j < 0)) return e
  if (i >= 0 && j >= 0) return { ...e, grupo: e.grupo.map((id) => (id === idA ? idB : id === idB ? idA : id)) }
  const [sai, entra] = i >= 0 ? [idA, idB] : [idB, idA]
  const quemSai = e.alunos.find((a) => a.id === sai)
  const quemEntra = e.alunos.find((a) => a.id === entra)
  if (!quemSai || !quemEntra) return e
  const [deixa, veste] = [{ ...quemSai.equipamentos }, { ...quemEntra.equipamentos }]
  for (const t of TIPOS_ITEM) {
    const item = deixa[t]
    if (!item || ganhoAoEquipar(quemEntra, item) <= 0) continue
    const antigo = veste[t]
    veste[t] = item
    if (antigo) deixa[t] = antigo
    else delete deixa[t]
  }
  return {
    ...e,
    grupo: e.grupo.map((id) => (id === sai ? entra : id)),
    alunos: e.alunos.map((a) => (a.id === sai ? { ...a, equipamentos: deixa } : a.id === entra ? { ...a, equipamentos: veste } : a)),
  }
}

/** Força própria, sem contar equipamentos, que passam de mão na troca. Aura de Mestre e feitiço de herói pesam um pouco mais. */
const forcaPropria = (a: Aluno) => poderDeCombate({ ...a, equipamentos: {} }) * (a.mestre ? 1.1 : 1) * (a.heroi ? 1.1 : 1)

/** Monta o grupo com alguém de Runas na frente, alguém de Alquimia na cura e os mais fortes que sobrarem. */
export function montarMelhorGrupo(e: EstadoJogo): EstadoJogo {
  const fila = [...e.alunos].sort((a, b) => forcaPropria(b) - forcaPropria(a))
  const base = (['runas', 'alquimia'] as const).map((m) => fila.find((a) => a.materia === m)).filter((a) => !!a)
  const ideal = [...base, ...fila.filter((a) => !base.includes(a))].slice(0, TAMANHO_GRUPO)
  let s = e
  for (const entra of ideal) {
    if (s.grupo.includes(entra.id)) continue
    if (s.grupo.length < TAMANHO_GRUPO) { s = alternarNoGrupo(s, entra.id); continue }
    const saem = grupoAtual(s).filter((a) => !ideal.some((b) => b.id === a.id))
    s = trocarNoGrupo(s, (saem.find((a) => a.materia === entra.materia) ?? saem[0]!).id, entra.id)
  }
  return s
}

export const materiaLiberada = (e: EstadoJogo, m: Aluno['materia']) => e.maiorAndar >= (ANDAR_DA_MATERIA[m] ?? 0)

/** Heróis não ocupam vaga nem encarecem a matrícula. */
export const matriculados = (e: EstadoJogo) => e.alunos.filter((a) => !a.heroi).length

export const custoRecrutar = (e: EstadoJogo) => 150 * (matriculados(e) - 2)

export function recrutar(e: EstadoJogo, materia: Aluno['materia']): EstadoJogo {
  if (!materiaLiberada(e, materia) || matriculados(e) >= MAXIMO_ALUNOS || e.ouro < custoRecrutar(e)) return e
  const { semente, sorte } = sortear(e)
  const nivel = Math.max(1, Math.min(...grupoAtual(e).map((a) => a.nivel)) - 2)
  const novo = criarAluno(`aluno-${e.alunos.length + 1}`, materia, nivel, sorte, e.alunos.map((a) => a.nome))
  return {
    ...e, semente, ouro: e.ouro - custoRecrutar(e), alunos: [...e.alunos, novo],
    grupo: e.grupo.length < TAMANHO_GRUPO ? [...e.grupo, novo.id] : e.grupo,
  }
}

export const podeMatricular = (e: EstadoJogo) => e.grupo.length < TAMANHO_GRUPO && e.alunos.length < TAMANHO_GRUPO && e.ouro >= custoRecrutar(e)
