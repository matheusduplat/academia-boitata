/** Joga partidas inteiras com um jogador automático e mede o ritmo do protótipo. */
import {
  andarParaRepetir, avancar, comprarRuna, construir, custoConstrucao, custoMelhoria, melhorarEquipado, TIPOS_ITEM, batalhaDaExpedicao, concluirBatalha, concluirProva, custoRecrutar,
  decisaoAutomatica, encaixarRuna, equiparMelhores, iniciarExpedicao, iniciarProva, metaAtual, metaCumprida, novoJogo, podeFazerProva,
  receberMeta, recrutar, recuar, type EstadoJogo, type Runa,
} from '../src/index.ts'

const PARTIDAS = Number(process.argv[2] ?? 40)

function trocarRunas(e: EstadoJogo, alunoId: string, runas: Runa[]) {
  const a = e.alunos.find((x) => x.id === alunoId)!
  let s = e
  ;([0, 1, 2] as const).forEach((i) => (s = encaixarRuna(s, alunoId, i, null)))
  if (runas.some((r) => s.runas[r] < runas.filter((x) => x === r).length)) {
    a.runas.forEach((r, i) => (s = encaixarRuna(s, alunoId, i as 0, r)))
    return s
  }
  runas.forEach((r, i) => (s = encaixarRuna(s, alunoId, i as 0, r)))
  return s
}

function cuidarDaEscola(e: EstadoJogo): EstadoJogo {
  let s = e
  for (let m = metaAtual(s); m && metaCumprida(s, m); m = metaAtual(s)) s = receberMeta(s, m.id)
  s = equiparMelhores(s)
  if (s.alunos.length === 3 && s.ouro >= custoRecrutar(s)) {
    s = recrutar(s, 'elementos')
    for (const r of [['vento', 'fogo'], ['fogo'], ['vento'], ['vida']] as Runa[][]) {
      if (s.alunos[3]!.runas.every((x) => !x)) s = trocarRunas(s, 'aluno-4', r)
    }
  }
  if (s.alunos.length > 3) for (let i = 0; i < 6; i++) {
    // Gasta no mais barato: melhorar o que o grupo usa ou construir.
    const opcoes = [
      ...s.alunos.flatMap((a) => TIPOS_ITEM.flatMap((t) => { const it = a.equipamentos[t]; return it && (it.melhoria ?? 0) < 5 && it.nivel >= 4 ? [{ custo: custoMelhoria(it) * 1.3, fazer: (x: EstadoJogo) => melhorarEquipado(x, a.id, t) }] : [] })),
      ...(['laboratorio', 'biblioteca', 'enfermaria'] as const).flatMap((c) => { const k = custoConstrucao(s, c); return k ? [{ custo: k, fazer: (x: EstadoJogo) => construir(x, c) }] : [] }),
    ].sort((a, b) => a.custo - b.custo)
    const antes = s
    if (opcoes[0] && s.ouro >= opcoes[0].custo) s = opcoes[0].fazer(s)
    if (s === antes) break
  }
  return s
}

const marcos: Record<string, number[]> = { descanso: [], recrutou: [], andar8: [], chefe: [], nivel10: [], mestre: [] }
const provas = { runas: [0, 0], elementos: [0, 0], alquimia: [0, 0] }
let derrotas = 0, expedicoes = 0, semFim = 0
const durAndar: number[][] = Array.from({ length: 11 }, () => [])
for (let p = 0; p < PARTIDAS; p++) {
  let e = novoJogo(1000 + p * 7919, 0)
  let seg = 0
  const feito = new Set<string>()
  const marcar = (k: string) => { if (!feito.has(k)) { feito.add(k); marcos[k]!.push(seg / 60) } }
  while (seg < 4 * 3600 && !(feito.has('chefe') && feito.has('mestre'))) {
    // Aprendeu com a primeira derrota para o chefe: troca Fogo por Água.
    if (e.maiorAndar >= 9 && !feito.has('chefe')) {
      if (e.alunos[1]!.runas[0] !== 'agua' && e.runas.agua === 0) e = comprarRuna(e, 'agua')
      e = trocarRunas(e, 'aluno-2', ['agua', 'vento'])
    }
    e = iniciarExpedicao(e, andarParaRepetir(e))
    expedicoes++
    while (e.expedicao) {
      const r = batalhaDaExpedicao(e.expedicao)
      seg += r.duracao + 1.5
      durAndar[e.expedicao.andar]!.push(r.duracao)
      e = concluirBatalha(e)
      if (e.expedicao) e = decisaoAutomatica(e) === 'recuar' ? recuar(e) : avancar(e)
    }
    if (e.relatorio!.desfecho === 'derrota') derrotas++
    if (e.maiorAndar >= 5) marcar('descanso')
    if (e.maiorAndar >= 8) marcar('andar8')
    if (e.maiorAndar >= 10) marcar('chefe')
    e = cuidarDaEscola(e)
    if (e.alunos.length > 3) marcar('recrutou')
    for (const a of e.alunos) {
      if (a.nivel >= 10) marcar('nivel10')
      if (podeFazerProva(e, a)) {
        e = concluirProva(iniciarProva(e, a.id))
        const ok = e.alunos.find((x) => x.id === a.id)!.mestre
        provas[a.materia][ok ? 0 : 1]!++
        if (ok) marcar('mestre')
      }
    }
  }
  if (!feito.has('chefe')) semFim++
}
const med = (l: number[]) => { const s = [...l].sort((a, b) => a - b); return s.length ? s.map((x) => x)[Math.floor(s.length / 2)]!.toFixed(1) : '-' }
const q = (l: number[], f: number) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) * f)]!.toFixed(1) : '-' }
console.log(`${PARTIDAS} partidas · ${expedicoes} expedições · ${(derrotas / expedicoes * 100).toFixed(0)}% derrotas · ${semFim} sem vencer o chefe em 4 h`)
console.table(Object.fromEntries(Object.entries(marcos).map(([k, l]) => [k, { chegaram: l.length, 'min (mediana)': med(l), p10: q(l, .1), p90: q(l, .9) }])))
console.log('duração mediana por andar (s):', durAndar.slice(1).map(med).join('  '))
console.log('provas [passou, reprovou]:', JSON.stringify(provas))
