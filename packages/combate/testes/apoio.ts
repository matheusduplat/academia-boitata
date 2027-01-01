import { criarAluno, criarSorte, novoJogo, RUNAS, type Aluno, type EstadoJogo, type Materia } from '../src/index.ts'

export const aluno = (id: string, materia: Materia, extra: Partial<Aluno> = {}): Aluno =>
  ({ ...criarAluno(id, materia, 10, criarSorte(id.length)), traco: 'estudioso', ...extra })
/** Partida como eram as de antes de o grupo precisar de professor: três alunos, e nada que diga com quem começou. */
export function antiga(semente: number): EstadoJogo {
  const { inicial: _, ...e } = novoJogo(semente, 0)
  const alunos = ([['runas', ['agua', 'agua', null]], ['elementos', ['fogo', 'vento', null]], ['alquimia', ['agua', 'vida', null]]] as const)
    .map(([m, runas], i) => ({ ...criarAluno(`aluno-${i + 1}`, m, 1, criarSorte(semente + i)), nome: `Aluno ${i + 1}`, runas: [...runas] as Aluno['runas'] }))
  return { ...e, alunos, grupo: alunos.map((a) => a.id), descobertos: ['agua+agua', 'fogo+vento', 'agua+vida'] }
}
export const totalRunas = (e: EstadoJogo) => RUNAS.reduce((s, r) => s + e.runas[r], 0) + e.alunos.flatMap((a) => a.runas).filter(Boolean).length
