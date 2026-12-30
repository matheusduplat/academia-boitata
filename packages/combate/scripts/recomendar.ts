/** Estima o Poder do grupo com que cada andar é vencido em 8 de 10 tentativas, na média dos grupos que um jogador monta. */
import { ANDARES, corrupcaoAoChegar, ESCOLA_VAZIA, localDo, NIVEL_MAXIMO, poderDoGrupo, simularBatalha } from '../src/index.ts'
import { GRUPOS, montar } from './apoio.ts'

const META = 0.8
const FAIXA = 100
const linhas: string[] = []
const [DE, ATE] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? ANDARES)]
for (let andar = DE; andar <= ATE; andar++) {
  const faixas = new Map<number, { v: number; n: number; d: number }>()
  for (const vagas of Object.values(GRUPOS)) for (let s = 0; s < 2400; s++) {
    const grupo = montar(vagas, 1 + (s % NIVEL_MAXIMO), andar, s)
    const f = Math.round(poderDoGrupo(grupo) / FAIXA) * FAIXA
    const l = simularBatalha({ grupo, inimigos: localDo(andar).inimigos, andar, semente: s, corrupcao: corrupcaoAoChegar(ESCOLA_VAZIA, andar) })
    const x = faixas.get(f) ?? { v: 0, n: 0, d: 0 }
    faixas.set(f, { v: x.v + Number(l.vitoria), n: x.n + 1, d: x.d + l.duracao })
  }
  const ordem = [...faixas].sort((a, b) => a[0] - b[0]).filter(([, x]) => x.n >= 10)
  // Vale a primeira faixa que se mantém boa também nas duas seguintes.
  const i = ordem.findIndex((_, k) => ordem.slice(k, k + 3).every(([, x]) => x.v / x.n >= META - 0.05))
  const achada = ordem[i]
  linhas.push(`${andar}: ${achada ? `${achada[0]} (${(achada[1].d / achada[1].n).toFixed(0)} s)` : 'nenhum'}`)
}
console.log(linhas.join('\n'))
