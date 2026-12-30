/** Mede a chance de passar na Prova de Mestre, com itens de cada faixa de andar. */
import { batalhaDaProva, criarAluno, criarSorte, gerarItem, MATERIAS, NIVEL_DA_PROVA, type Aluno, type EspacosDeRuna } from '../src/index.ts'

const RUNAS: Record<string, EspacosDeRuna> = { runas: ['agua', 'agua', null], elementos: ['fogo', 'vento', null], alquimia: ['agua', 'vida', null], invocacao: ['sombra', 'vento', null], ilusao: ['vento', 'sombra', null] }
for (const m of MATERIAS) {
  const linha = [0, 10, 15, 20].map((andar) => {
    let ok = 0
    for (let s = 0; s < 300; s++) {
      const sorte = criarSorte(s * 31 + 7)
      const a: Aluno = criarAluno('a', m, NIVEL_DA_PROVA, sorte, [], RUNAS[m])
      for (let i = 0; andar && i < 6; i++) { const it = gerarItem(`${i}`, andar, sorte); a.equipamentos[it.tipo] = it }
      if (batalhaDaProva({ aluno: a, semente: s }).vitoria) ok++
    }
    return `${andar ? `itens do andar ${andar}` : 'sem itens'}: ${(ok / 3).toFixed(0)}%`
  })
  console.log(m.padEnd(10), linha.join(' · '))
}
