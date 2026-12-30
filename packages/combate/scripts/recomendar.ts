/** Estima o Poder do grupo com que cada andar passa a ser vencido em pelo menos 7 de 10 tentativas. */
import { ANDARES, CORRUPCAO_POR_ANDAR, criarAluno, criarSorte, gerarItem, poderDeCombate, localDo, simularBatalha, type Aluno, type EspacosDeRuna, type Materia } from '../src/index.ts'

const TIME: [Materia, EspacosDeRuna][] = [['runas', ['agua', 'agua', null]], ['elementos', ['agua', 'vento', null]], ['alquimia', ['agua', 'vida', null]], ['elementos', ['vento', 'vento', null]]]
const saida: number[] = []
for (let andar = 1; andar <= ANDARES; andar++) {
  const faixas = new Map<number, [number, number]>()
  for (let s = 0; s < 2500; s++) {
    const sorte = criarSorte(s * 17 + andar)
    const nivel = 1 + (s % 10) + (andar > 10 ? 9 : 0)
    const grupo: Aluno[] = TIME.slice(0, s % 3 ? 4 : 3).map(([m, r], i) => {
      const a = criarAluno(`a${i}`, m, nivel, sorte, [], r)
      for (let k = 0; k < Math.min(3, nivel - 1); k++) { const it = gerarItem(`${k}`, Math.max(1, Math.min(andar, nivel)), sorte); a.equipamentos[it.tipo] = it }
      return a
    })
    const poder = grupo.reduce((t, a) => t + poderDeCombate(a), 0)
    const f = Math.floor(poder / 100) * 100
    const r = simularBatalha({ grupo, inimigos: localDo(andar).inimigos, andar, semente: s, corrupcao: CORRUPCAO_POR_ANDAR * (localDo(andar).andar - 1) })
    const v = faixas.get(f) ?? [0, 0]
    faixas.set(f, [v[0] + Number(r.vitoria), v[1] + 1])
  }
  const ordem = [...faixas].sort((a, b) => a[0] - b[0]).filter(([, v]) => v[1] >= 8)
  const i = ordem.findIndex((_, k) => ordem.slice(k, k + 3).every(([, v]) => v[0] / v[1] >= 0.7))
  saida.push(ordem[i]?.[0] ?? -1)
}
console.log(saida.join(', '))
