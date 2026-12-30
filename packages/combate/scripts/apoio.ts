import { criarAluno, criarHeroi, criarSorte, gerarItem, type Aluno, type EspacosDeRuna, type HeroiId, type Materia } from '../src/index.ts'

type Vaga = [Materia | HeroiId, EspacosDeRuna]
/** Grupos que um jogador monta de verdade, dos descuidados aos bem pensados. */
export const GRUPOS: Record<string, Vaga[]> = {
  'inicial, com fogo': [['runas', ['agua', 'agua', null]], ['elementos', ['fogo', 'vento', null]], ['alquimia', ['agua', 'vida', null]], ['quiteria', ['agua', 'vida', null]]],
  'inicial, sem fogo': [['runas', ['agua', 'agua', null]], ['elementos', ['vento', 'vento', null]], ['alquimia', ['agua', 'vida', null]], ['quiteria', ['agua', 'vida', null]]],
  '2 de dano': [['runas', ['agua', 'agua', null]], ['elementos', ['agua', 'vento', null]], ['alquimia', ['agua', 'vida', null]], ['elementos', ['vento', 'vento', null]]],
  'com Invocação': [['runas', ['agua', 'agua', null]], ['elementos', ['vento', 'vento', null]], ['alquimia', ['agua', 'vida', null]], ['invocacao', ['vento', 'vento', null]]],
  'com Ilusão': [['runas', ['agua', 'agua', null]], ['elementos', ['vento', 'vento', null]], ['alquimia', ['agua', 'vida', null]], ['ilusao', ['vento', 'vento', null]]],
  'sem cura': [['runas', ['agua', 'agua', null]], ['elementos', ['vento', 'vento', null]], ['elementos', ['agua', 'vento', null]], ['ilusao', ['vento', 'vento', null]]],
}
const ehHeroi = (m: Materia | HeroiId): m is HeroiId => ['quiteria', 'zuri', 'tico', 'icaro', 'selma'].includes(m)

/** Monta um grupo com nível e itens que combinam com o andar. */
export function montar(vagas: Vaga[], nivel: number, andar: number, semente: number): Aluno[] {
  const sorte = criarSorte(semente * 31 + andar)
  return vagas.map(([m, runas], i) => {
    const a: Aluno = ehHeroi(m) ? { ...criarHeroi(m, nivel), runas } : criarAluno(`a${i}`, m, nivel, sorte, [], runas)
    for (let k = 0; k < 3; k++) {
      const item = gerarItem(`${k}`, Math.max(1, Math.min(andar, nivel + 2)), sorte)
      a.equipamentos[item.tipo] = item
    }
    return a
  })
}
