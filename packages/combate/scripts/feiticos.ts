/** Compara os feitiços: troca o de um aluno e mede quantas lutas o grupo vence e quanta vida sobra. */
import { criarAluno, criarSorte, FEITICOS, gerarItem, MATERIAS, NOME_MATERIA, RUINA, simularBatalha, type Aluno, type EspacosDeRuna, type Runa } from '../src/index.ts'

const PADRAO: EspacosDeRuna[] = [['agua', 'agua', null], ['fogo', 'vento', null], ['agua', 'vida', null]]
const LUTAS = 160
const medir = (quem: number, runas: EspacosDeRuna, andar: number, nivel: number) => {
  let v = 0, vida = 0
  for (let s = 0; s < LUTAS; s++) {
    const sorte = criarSorte(s * 7 + 3)
    const grupo = MATERIAS.map((m, i): Aluno => {
      const a = criarAluno(`a${i}`, m, nivel, sorte, [], i === quem ? runas : PADRAO[i]!)
      for (let k = 0; k < 3; k++) { const it = gerarItem(`${k}`, andar - 2, sorte); a.equipamentos[it.tipo] = it }
      return a
    })
    const r = simularBatalha({ grupo, inimigos: RUINA.inimigos[andar - 1]!, andar, semente: s, corrupcao: 3 * (andar - 1) })
    if (r.vitoria) v++
    vida += Object.values(r.vidas).reduce((x, y) => x + y, 0) / 3
  }
  return { v: (v / LUTAS) * 100, vida: (vida / LUTAS) * 100 }
}
MATERIAS.forEach((m, quem) => {
  const linhas = FEITICOS.map((f) => {
    const runas = [...(f.id.split('+') as Runa[]), null, null].slice(0, 3) as EspacosDeRuna
    const [comum, chefe] = [medir(quem, runas, 8, 4), medir(quem, runas, 10, 9)]
    return { nome: f.nome, runas: f.id, a8: comum.v, vida: comum.vida, a10: chefe.v, media: (comum.v + chefe.v) / 2 }
  }).sort((a, b) => b.media - a.media)
  const nada = [medir(quem, [null, null, null], 8, 4).v, medir(quem, [null, null, null], 10, 9).v]
  console.log(`\n${NOME_MATERIA[m]} (sem feitiço: ${nada.map((x) => x.toFixed(0)).join('/')})`)
  for (const l of [...linhas.slice(0, 6), null, ...linhas.slice(-5)]) console.log(l ? `  ${l.nome.padEnd(22)} ${l.runas.padEnd(18)} andar 8: ${l.a8.toFixed(0).padStart(3)}%  Boitatá: ${l.a10.toFixed(0).padStart(3)}%` : '  ...')
})
