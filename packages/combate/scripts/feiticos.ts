/** Compara os feitiços: troca o de um aluno e mede quantas lutas o grupo vence e quanta vida sobra. */
import { CORRUPCAO_POR_ANDAR, criarAluno, criarSorte, FEITICOS, gerarItem, NOME_MATERIA, localDo, simularBatalha, type Aluno, type EspacosDeRuna, type Materia, type Runa } from '../src/index.ts'

const TIME: readonly Materia[] = ['runas', 'elementos', 'alquimia']
const PADRAO: EspacosDeRuna[] = [['agua', 'agua', null], ['fogo', 'vento', null], ['agua', 'vida', null]]
/** Nível em que o Boitatá ainda é um desafio para três alunos. */
const NIVEL_CHEFE = Number(process.argv[2] ?? 9)
const LUTAS = 120
const medir = (quem: number, runas: EspacosDeRuna, andar: number, nivel: number) => {
  let v = 0, vida = 0
  for (let s = 0; s < LUTAS; s++) {
    const sorte = criarSorte(s * 7 + 3)
    const grupo = TIME.map((m, i): Aluno => {
      const a = criarAluno(`a${i}`, m, nivel, sorte, [], i === quem ? runas : andar === 10 && m === 'elementos' ? ['agua', 'vento', null] : PADRAO[i]!)
      for (let k = 0; k < 3; k++) { const it = gerarItem(`${k}`, andar - 2, sorte); a.equipamentos[it.tipo] = it }
      return a
    })
    const r = simularBatalha({ grupo, inimigos: localDo(andar).inimigos, andar, semente: s, corrupcao: CORRUPCAO_POR_ANDAR * (localDo(andar).andar - 1) })
    if (r.vitoria) v++
    vida += Object.values(r.vidas).reduce((x, y) => x + y, 0) / 3
  }
  return { v: (v / LUTAS) * 100, vida: (vida / LUTAS) * 100 }
}
TIME.forEach((m, quem) => {
  const linhas = FEITICOS.map((f) => {
    const runas = [...(f.id.split('+') as Runa[]), null, null].slice(0, 3) as EspacosDeRuna
    const [comum, chefe] = [medir(quem, runas, 8, 3), medir(quem, runas, 10, NIVEL_CHEFE)]
    return { nome: f.nome, runas: f.id, a8: comum.v, vida: comum.vida, a10: chefe.v, media: (comum.v + chefe.v) / 2 }
  }).sort((a, b) => b.media - a.media)
  const nada = [medir(quem, [null, null, null], 8, 3).v, medir(quem, [null, null, null], 10, NIVEL_CHEFE).v]
  console.log(`\n${NOME_MATERIA[m]} (sem feitiço: ${nada.map((x) => x.toFixed(0)).join('/')})`)
  for (const l of [...linhas.slice(0, 6), null, ...linhas.slice(-5)]) console.log(l ? `  ${l.nome.padEnd(22)} ${l.runas.padEnd(18)} andar 8: ${l.a8.toFixed(0).padStart(3)}%  Boitatá: ${l.a10.toFixed(0).padStart(3)}%` : '  ...')
})
