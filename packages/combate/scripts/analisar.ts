/** Mostra de onde vêm dano, cura e escudo, e quanto cada grupo vence, com o poder próximo do sugerido. Uso: node scripts/analisar.ts [andar...] */
import { corrupcaoAoChegar, ESCOLA_VAZIA, localDo, poderDoGrupo, simularBatalha } from '../src/index.ts'
import { GRUPOS, montar } from './apoio.ts'

const andares = process.argv.slice(2).map(Number)
for (const andar of andares.length ? andares : [10, 15, 20]) {
  const local = localDo(andar)
  const sugerido = local.ruina.recomendado[local.andar - 1]!
  console.log(`\n${local.ruina.nome}, andar ${local.andar} · sugerido ${sugerido}`)
  const tabela: Record<string, unknown>[] = []
  for (const [nome, vagas] of Object.entries(GRUPOS)) for (const alvo of [0.9, 1, 1.25]) {
    const soma = { n: 0, v: 0, d: 0, dano: 0, golpe: 0, cura: 0, escudo: 0, recebe: 0, vidaInimiga: 0 }
    for (let s = 0; s < 6000 && soma.n < 150; s++) {
      const grupo = montar(vagas, 1 + (s % 20), andar, s)
      if (Math.abs(poderDoGrupo(grupo) / (sugerido * alvo) - 1) > 0.05) continue
      const l = simularBatalha({ grupo, inimigos: local.inimigos, andar, semente: s, corrupcao: corrupcaoAoChegar(ESCOLA_VAZIA, andar) })
      const inimigo = new Set(l.lutadores.filter((x) => x.lado === 'inimigos').map((x) => x.id))
      let ultimo: { autor: string; feitico: boolean } | null = null
      soma.n++; soma.v += Number(l.vitoria); soma.d += l.duracao
      for (const e of l.eventos) {
        if (e.tipo === 'acao') ultimo = e
        if (e.tipo === 'dano') {
          if (inimigo.has(e.alvo)) { soma.dano += e.valor; if (!ultimo?.feitico) soma.golpe += e.valor } else soma.recebe += e.valor
        }
        if (e.tipo === 'cura') soma.cura += e.valor
      }
      soma.vidaInimiga += l.lutadores.filter((x) => inimigo.has(x.id)).reduce((t, x) => t + x.vidaMaxima, 0)
    }
    if (!soma.n) continue
    const s = soma
    tabela.push({ grupo: nome, poder: `${alvo * 100}%`, amostras: s.n, vence: `${Math.round((s.v / s.n) * 100)}%`, duração: +(s.d / s.n).toFixed(0), 'dano/s': +(s.dano / s.d).toFixed(0), 'só golpes': `${Math.round((s.golpe / s.dano) * 100)}%`, 'recebe/s': +(s.recebe / s.d).toFixed(0), 'cura/s': +(s.cura / s.d).toFixed(0), 'vida inimiga': Math.round(s.vidaInimiga / s.n) })
  }
  console.table(tabela)
}
