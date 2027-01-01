/** Quem luta: matrícula, reserva e trocas. */
import { ANDAR_DA_MATERIA, criarAluno, MATERIAS } from './alunos.ts'
import { faltaNoGrupo, grupoAtual, sortear, TAMANHO_GRUPO, type EstadoJogo } from './estado.ts'
import { feiticoDasRunas } from './feiticos.ts'
import { chegadas, criarHeroi } from './herois.ts'
import { TIPOS_ITEM } from './itens.ts'
import { ganhoAoEquipar } from './mochila.ts'
import type { Sorte } from './sorte.ts'
import type { Aluno, HeroiId, Materia } from './tipos.ts'

export const MAXIMO_ALUNOS = 8

/** O que quebraria a regra do grupo sem esta pessoa; null se ela pode sair. */
export const faltaSemEle = (e: EstadoJogo, id: string) => faltaNoGrupo(grupoAtual(e).filter((a) => a.id !== id))
/** O que quebraria a regra do grupo depois da troca; null se ela pode ser feita. */
export const faltaNaTroca = (e: EstadoJogo, idA: string, idB: string) => faltaNoGrupo(grupoAtual(trocarLugares(e, idA, idB)))

export function alternarNoGrupo(e: EstadoJogo, alunoId: string): EstadoJogo {
  if (e.grupo.includes(alunoId)) return faltaSemEle(e, alunoId) ? e : { ...e, grupo: e.grupo.filter((i) => i !== alunoId) }
  const novo = { ...e, grupo: [...e.grupo, alunoId] }
  return e.grupo.length < TAMANHO_GRUPO && !faltaNoGrupo(grupoAtual(novo)) ? novo : e
}

/**
 * Troca duas pessoas de lugar, se o grupo continuar com um professor e algum aluno. Entre o grupo e a reserva, quem entra também fica com os
 * equipamentos de quem sai que forem melhores que os seus. Dentro do grupo, só muda a ordem.
 */
export const trocarNoGrupo = (e: EstadoJogo, idA: string, idB: string): EstadoJogo => (faltaNaTroca(e, idA, idB) ? e : trocarLugares(e, idA, idB))

/** A troca sem conferir a regra, para quem confere só no fim. Fora das regras, use trocarNoGrupo. */
export function trocarLugares(e: EstadoJogo, idA: string, idB: string): EstadoJogo {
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

export const materiaLiberada = (e: EstadoJogo, m: Aluno['materia']) => e.maiorAndar >= (ANDAR_DA_MATERIA[m] ?? 0)

/** Professores não ocupam vaga nem encarecem a matrícula. */
export const matriculados = (e: EstadoJogo) => e.alunos.filter((a) => !a.heroi).length

/** O jogo começa com dois alunos; antes começava com três, e o preço para quem tem três ou mais continua o mesmo. */
export const custoRecrutar = (e: EstadoJogo) => 150 * Math.max(1, matriculados(e) - 2)

export function recrutar(e: EstadoJogo, materia: Aluno['materia']): EstadoJogo {
  if (!materiaLiberada(e, materia) || matriculados(e) >= MAXIMO_ALUNOS || e.ouro < custoRecrutar(e)) return e
  const { semente, sorte } = sortear(e)
  return { ...receberAluno(e, materia, sorte), semente, ouro: e.ouro - custoRecrutar(e) }
}

/** Um aluno novo entra um pouco abaixo do nível do grupo, e já luta se houver vaga. */
function receberAluno(e: EstadoJogo, materia: Materia, sorte: Sorte): EstadoJogo {
  const nivel = Math.max(1, Math.min(...grupoAtual(e).map((a) => a.nivel)) - 2)
  const novo = criarAluno(`aluno-${e.alunos.length + 1}`, materia, nivel, sorte, e.alunos.map((a) => a.nome))
  return { ...e, alunos: [...e.alunos, novo], grupo: e.grupo.length < TAMANHO_GRUPO ? [...e.grupo, novo.id] : e.grupo }
}

/** Chance de achar um aluno perdido a cada vitória com o jogo aberto, em porcentagem: a mesma para todos, em qualquer andar. */
export const CHANCE_DE_ALUNO = 1

/** Às vezes, quem vence acha um aluno perdido nas Ruínas. Só enquanto há lugar na academia. */
export function acharAluno(e: EstadoJogo, sorte: Sorte): EstadoJogo {
  if (!sorte.chance(CHANCE_DE_ALUNO / 100) || matriculados(e) >= MAXIMO_ALUNOS) return e
  const novo = receberAluno(e, sorte.escolher(MATERIAS.filter((m) => materiaLiberada(e, m))), sorte)
  return { ...novo, ultima: { ...novo.ultima!, aluno: novo.alunos.at(-1)!.id } }
}

/** Professores que ainda não estão na academia, com o andar em que chegam de graça e o preço para vir antes. */
export const professoresPorVir = (e: EstadoJogo) => chegadas(e.inicial).filter((c) => !e.alunos.some((a) => a.heroi === c.id)).map((c) => ({ ...c, custo: 100 * c.andar }))

export function contratarProfessor(e: EstadoJogo, id: HeroiId): EstadoJogo {
  const p = professoresPorVir(e).find((x) => x.id === id)
  return p && e.ouro >= p.custo ? admitirProfessor({ ...e, ouro: e.ouro - p.custo }, id) : e
}

/** Um professor entra para a academia, no nível do grupo. Só luta se o grupo ainda não tiver professor. */
export function admitirProfessor(e: EstadoJogo, id: HeroiId): EstadoJogo {
  const professor = criarHeroi(id, Math.max(1, Math.min(...grupoAtual(e).map((a) => a.nivel))))
  const feitico = feiticoDasRunas(professor.runas)!.feitico.id
  return {
    ...e, alunos: [...e.alunos, professor],
    grupo: e.grupo.length < TAMANHO_GRUPO && !grupoAtual(e).some((a) => a.heroi) ? [...e.grupo, professor.id] : e.grupo,
    descobertos: e.descobertos.includes(feitico) ? e.descobertos : [...e.descobertos, feitico],
  }
}

/** Há vaga no grupo e nenhum aluno na reserva para ela. Professores da reserva não contam: só um luta. */
export const podeMatricular = (e: EstadoJogo) => e.grupo.length < TAMANHO_GRUPO && matriculados(e) < TAMANHO_GRUPO - 1 && e.ouro >= custoRecrutar(e)
