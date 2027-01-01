/** Joga partidas inteiras com um jogador automático e mede o ritmo do jogo com cada professor inicial. Uso: node scripts/balancear.ts [partidas] [sozinho] [professor] */
import {
  comprarRuna, seguir, construir, custoConstrucao, custoMelhoria, melhorarEquipado, TAMANHO_GRUPO, TIPOS_ITEM, batalhaDaExpedicao, concluirBatalha, concluirProva, custoRecrutar,
  encaixarRuna, equiparMelhores, faltaNoGrupo, grupoAtual, HEROIS, iniciarExpedicao, iniciarProva, INICIOS, matriculados, montarMelhorGrupo, novoJogo, podeFazerProva, poderDeCombate,
  receberMetas, recrutar, type EstadoJogo, type HeroiId, type Materia, type Runa,
} from '../src/index.ts'

const PARTIDAS = Number(process.argv[2] ?? 30)
/** O mesmo número de alunos que o jogador automático sempre teve, para comparar com medições antigas. */
const ALUNOS = 4
/** Passe "sozinho" para medir o jogo sem nenhum comando. */
const ATENTO = process.argv[3] !== 'sozinho'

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

const RUNAS_DE: Record<Materia, Runa[][]> = {
  runas: [['agua', 'agua'], ['agua'], ['vida']], alquimia: [['agua', 'vida'], ['vida'], ['agua']],
  elementos: [['vento', 'fogo'], ['fogo'], ['vento'], ['vida']], invocacao: [], ilusao: [],
}

/** O professor mais forte, alguém de Runas, alguém de Alquimia e os mais fortes que couberem, contando os itens. */
function escalar(e: EstadoJogo): string[] {
  const porPoder = [...e.alunos].sort((a, b) => poderDeCombate(b) - poderDeCombate(a))
  const professor = porPoder.find((a) => a.heroi)!
  const alunos = porPoder.filter((a) => !a.heroi)
  const base = (['runas', 'alquimia'] as const).flatMap((m) => (professor.materia === m ? [] : alunos.find((a) => a.materia === m) ?? []))
  const grupo = [professor, ...base, ...alunos.filter((a) => !base.includes(a))].slice(0, TAMANHO_GRUPO)
  return grupo.map((a) => a.id)
}

function cuidarDaEscola(e: EstadoJogo): EstadoJogo {
  // Com todos matriculados, aperta "Montar o melhor grupo" de vez em quando, como faz quem está preso em um andar.
  const completo = matriculados(e) >= ALUNOS && e.grupo.length >= TAMANHO_GRUPO
  let s = receberMetas(!completo ? { ...e, grupo: escalar(e) } : e.derrotas % 4 === 3 ? montarMelhorGrupo(e) : e)
  s = equiparMelhores(s)
  if (matriculados(s) < ALUNOS && s.ouro >= custoRecrutar(s)) {
    // Primeiro a matéria que falta; depois, mais dano.
    const nova = (['runas', 'alquimia'] as const).find((m) => !s.alunos.some((a) => a.materia === m && (!a.heroi || s.grupo.includes(a.id)))) ?? 'elementos'
    s = recrutar(s, nova)
    const { id } = s.alunos.at(-1)!
    for (const r of RUNAS_DE[nova]) if (s.alunos.at(-1)!.runas.every((x) => !x)) s = trocarRunas(s, id, r)
  }
  if (matriculados(s) >= ALUNOS) for (let i = 0; i < 6; i++) {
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

const MARCOS = ['descanso', 'grupo de 4', 'andar 8', 'chefe', 'bonde', 'nível 10', 'mula', 'capitao', 'nível 20', 'mestre', 'ipupiara'] as const
type Marco = (typeof MARCOS)[number]
const ANDAR_DO_MARCO: [number, Marco][] = [[5, 'descanso'], [8, 'andar 8'], [10, 'chefe'], [15, 'bonde'], [20, 'mula'], [25, 'capitao'], [30, 'ipupiara']]

export function medir(inicial: HeroiId, partidas: number, atento = true) {
  const marcos = Object.fromEntries(MARCOS.map((m) => [m, [] as number[]])) as Record<Marco, number[]>
  let derrotas = 0, lutas = 0, semFim = 0
  for (let p = 0; p < partidas; p++) {
    let e = novoJogo(1000 + p * 7919, 0, inicial)
    let seg = 0
    const feito = new Set<Marco>()
    const marcar = (k: Marco) => { if (!feito.has(k)) { feito.add(k); marcos[k].push(seg / 60) } }
    while (seg < 6 * 3600 && !feito.has('ipupiara')) {
      /** Quem causa o dano do grupo desde o começo. */
      const atirador = e.alunos.find((a) => a.materia === 'elementos')
      // Aprendeu com a primeira derrota para o chefe: troca Fogo por Água.
      if (atirador && e.maiorAndar >= 9 && !feito.has('chefe')) {
        if (!atirador.runas.includes('agua') && e.runas.agua === 0) e = comprarRuna(e, 'agua')
        e = trocarRunas(e, atirador.id, ['agua', 'vento'])
      }
      // Contra o Ipupiara, que resiste a Água, volta para o Fogo.
      if (atirador && e.maiorAndar >= 29) e = trocarRunas(e, atirador.id, ['fogo', 'vento'])
      e = e.expedicao ? seguir(e) : iniciarExpedicao(e)
      lutas++
      const r = batalhaDaExpedicao(e.expedicao!)
      seg += r.duracao + (r.vitoria ? 3 : 3.8)
      e = concluirBatalha(e, r)
      if (!r.vitoria) derrotas++
      for (const [andar, m] of ANDAR_DO_MARCO) if (e.maiorAndar >= andar) marcar(m)
      if (atento) {
        e = cuidarDaEscola(e)
        for (const a of e.alunos) if (podeFazerProva(e, a)) e = concluirProva(iniciarProva(e, a.id))
      }
      if (e.grupo.length > 3) marcar('grupo de 4')
      if (e.alunos.some((a) => a.nivel >= 10)) marcar('nível 10')
      if (e.alunos.some((a) => a.nivel >= 20)) marcar('nível 20')
      if (e.alunos.some((a) => a.mestre)) marcar('mestre')
      if (faltaNoGrupo(grupoAtual(e))) throw new Error('Grupo fora da regra')
    }
    if (!feito.has('ipupiara')) semFim++
  }
  return { marcos, derrotas, lutas, semFim }
}

const parte = (l: number[], f: number) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) * f)]!.toFixed(1) : '-' }
if (import.meta.main) {
  const quais = INICIOS.map((i) => i.id).filter((id) => !process.argv[4] || id === process.argv[4])
  const medidas = quais.map((id) => [id, medir(id, PARTIDAS, ATENTO)] as const)
  for (const [id, m] of medidas) console.log(`${HEROIS[id].nome}: ${PARTIDAS} partidas · ${m.lutas} lutas · ${(m.derrotas / m.lutas * 100).toFixed(0)}% derrotas · ${m.semFim} sem vencer o Ipupiara em 6 h`)
  console.log('minutos: mediana (de cada dez partidas, a mais rápida e a mais lenta)')
  console.table(Object.fromEntries(MARCOS.map((k) => [k, Object.fromEntries(medidas.map(([id, m]) => [id, `${parte(m.marcos[k], .5)} (${parte(m.marcos[k], .1)} a ${parte(m.marcos[k], .9)})`]))])))
}
