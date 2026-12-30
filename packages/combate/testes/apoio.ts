import { criarAluno, criarSorte, RUNAS, type Aluno, type EstadoJogo, type Materia } from '../src/index.ts'

export const aluno = (id: string, materia: Materia, extra: Partial<Aluno> = {}): Aluno =>
  ({ ...criarAluno(id, materia, 10, criarSorte(id.length)), traco: 'estudioso', ...extra })
export const totalRunas = (e: EstadoJogo) => RUNAS.reduce((s, r) => s + e.runas[r], 0) + e.alunos.flatMap((a) => a.runas).filter(Boolean).length
