/** Prova de Mestre: um aluno sozinho contra o eco da própria matéria. */
import { NIVEL_DA_PROVA } from './alunos.ts'
import { simularBatalha } from './batalha.ts'
import { sortear, type EstadoJogo } from './estado.ts'
import { ECO_DA_PROVA } from './ruinas.ts'
import type { Aluno, ResultadoBatalha } from './tipos.ts'

export const prontoParaProva = (a: Aluno) => a.nivel >= NIVEL_DA_PROVA && !a.mestre

/** A prova acontece entre uma luta e outra. */
export const podeFazerProva = (e: EstadoJogo, a: Aluno) => prontoParaProva(a) && e.expedicao?.fase !== 'lutando' && !e.prova

export function iniciarProva(e: EstadoJogo, alunoId: string): EstadoJogo {
  const aluno = e.alunos.find((a) => a.id === alunoId)
  if (!aluno || !podeFazerProva(e, aluno)) return e
  const { semente } = sortear(e)
  return { ...e, semente, expedicao: null, prova: { aluno, semente } }
}

export const batalhaDaProva = (p: NonNullable<EstadoJogo['prova']>): ResultadoBatalha =>
  simularBatalha({ grupo: [p.aluno], inimigos: [ECO_DA_PROVA[p.aluno.materia]], andar: 1, semente: p.semente })

const AMOSTRAS_DA_CHANCE = 12
/** Chance de o aluno de agora passar na prova, de 0 a 1. */
export function chanceDePassar(aluno: Aluno): number {
  let passou = 0
  for (let i = 1; i <= AMOSTRAS_DA_CHANCE; i++) if (batalhaDaProva({ aluno, semente: i * 7919 }).vitoria) passou++
  return passou / AMOSTRAS_DA_CHANCE
}

export function concluirProva(e: EstadoJogo): EstadoJogo {
  if (!e.prova) return e
  const passou = batalhaDaProva(e.prova).vitoria
  const id = e.prova.aluno.id
  return { ...e, prova: null, alunos: passou ? e.alunos.map((a) => (a.id === id ? { ...a, mestre: true } : a)) : e.alunos }
}

export const alunosProntosParaProva = (e: EstadoJogo) => e.alunos.filter(prontoParaProva).length
