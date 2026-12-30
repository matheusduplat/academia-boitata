/** Compara o Modo Soneca com o mesmo tempo de jogo aberto, sem comandos, em vários pontos do progresso. */
import { batalhaDaExpedicao, concluirBatalha, grupoAtual, iniciarExpedicao, novoJogo, receberSoneca, seguir, type EstadoJogo } from '../src/index.ts'

function jogar(e: EstadoJogo, ate: (e: EstadoJogo, seg: number) => boolean) {
  let seg = 0, ouro = 0, xp = 0
  while (!ate(e, seg) && seg < 12 * 3600) {
    e = e.expedicao ? seguir(e) : iniciarExpedicao(e)
    const r = batalhaDaExpedicao(e.expedicao!)
    seg += r.duracao + (r.vitoria ? 3 : 3.8)
    e = concluirBatalha(e)
    ouro += e.ultima!.ouro
    xp += e.ultima!.xp
  }
  return { e, seg, ouro, xp }
}
const media = (l: number[]) => l.reduce((a, b) => a + b, 0) / l.length
const nivel = (e: EstadoJogo) => media(grupoAtual(e).map((a) => a.nivel))
for (const alvo of [3, 6, 9, 13, 17, 20, 25]) {
  const linhas = [1, 2, 3, 4, 5, 6].map((s) => {
    const { e } = jogar(novoJogo(s * 7919, 0), (x) => x.maiorAndar >= alvo)
    const aberto = jogar(e, (_, seg) => seg >= 1800)
    const t = performance.now()
    const curta = receberSoneca({ ...e, ultimaVez: 0 }, 1800_000)
    const noite = receberSoneca({ ...e, ultimaVez: 0 }, 8 * 3600_000)
    const ms = performance.now() - t
    return { xp: curta.ganho!.xp / aberto.xp * (aberto.seg / 1800), ouro: curta.ganho!.ouro / aberto.ouro * (aberto.seg / 1800), n0: nivel(e), n1: nivel(aberto.e), n8: nivel(noite.estado), ouro8: noite.ganho!.ouro, ms }
  })
  const m = (k: keyof (typeof linhas)[0]) => media(linhas.map((l) => l[k]))
  console.log(`venceu ${alvo}: XP ${(m('xp') * 100).toFixed(0)}% e ouro ${(m('ouro') * 100).toFixed(0)}% do aberto · nível ${m('n0').toFixed(1)} → 30 min aberto ${m('n1').toFixed(1)}, noite ${m('n8').toFixed(1)} · ouro da noite ${m('ouro8').toFixed(0)} · ${m('ms').toFixed(0)} ms`)
}
