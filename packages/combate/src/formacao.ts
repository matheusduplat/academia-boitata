/** Qual grupo escolher: o botão que monta o melhor e o acerto de partidas antigas. As duas decisões lutam de verdade antes de trocar alguém. */
import { criarAluno, poderDeCombate } from './alunos.ts'
import { simularBatalha } from './batalha.ts'
import { andarLiberado, faltaNoGrupo, grupoAtual, poderDoGrupo, TAMANHO_GRUPO, type EstadoJogo } from './estado.ts'
import { corrupcaoAoChegar } from './expedicao.ts'
import { admitirProfessor, trocarLugares } from './grupo.ts'
import { localDo } from './ruinas.ts'
import { criarSorte } from './sorte.ts'
import type { Aluno } from './tipos.ts'

const LUTAS = 12
/** Como o grupo se sai em um andar, do que mais importa para o que menos importa: vitórias, quanto feriu quando perdeu e poder. */
type Nota = readonly [vitorias: number, feriu: number, poder: number]
function notaNo(e: EstadoJogo, andar: number): Nota {
  const grupo = grupoAtual(e)
  const corrupcao = corrupcaoAoChegar(e.construcoes, andar)
  let [vitorias, feriu] = [0, 0]
  for (let i = 1; i <= LUTAS; i++) {
    const r = simularBatalha({ grupo, inimigos: localDo(andar).inimigos, andar, semente: i * 7919, corrupcao })
    if (r.vitoria) vitorias++
    else feriu += r.progresso
  }
  // Arredondado, para uma diferença que é só sorte não valer mais que o poder.
  return [vitorias, vitorias === LUTAS ? 10 : Math.round((feriu / (LUTAS - vitorias)) * 10), poderDoGrupo(grupo)]
}
const melhorQue = (a: Nota, b: Nota) => { const i = a.findIndex((v, k) => v !== b[k]); return i >= 0 && a[i]! > b[i]! }

/** Força própria, sem contar equipamentos, que passam de mão na troca. Aura de Mestre e feitiço de professor pesam um pouco mais. */
const forcaPropria = (a: Aluno) => poderDeCombate({ ...a, equipamentos: {} }) * (a.mestre ? 1.1 : 1) * (a.heroi ? 1.1 : 1)
const porForca = (l: readonly Aluno[]) => [...l].sort((a, b) => forcaPropria(b) - forcaPropria(a))

/** Os de `base` e os mais fortes que sobrarem, com professor e aluno se a academia tiver. */
function completar(fila: Aluno[], base: Aluno[]): Aluno[] {
  const ideal = [...base, ...fila.filter((a) => !base.includes(a))].slice(0, TAMANHO_GRUPO)
  const falta = faltaNoGrupo(ideal)
  if (!falta) return ideal
  // Entra o melhor que falta. Sai quem ele substitui na mesma matéria, ou o mais fraco que não faz falta na frente nem na cura.
  const trocas = fila.filter((a) => !!a.heroi === (falta === 'professor'))
    .flatMap((entra) => ideal.filter((sai) => !base.includes(sai) || sai.materia === entra.materia).map((sai) => ({ entra, sai, ganho: forcaPropria(entra) - forcaPropria(sai) })))
  if (!trocas.length) return ideal
  const { entra, sai } = trocas.reduce((x, y) => (y.ganho > x.ganho ? y : x))
  return ideal.map((a) => (a === sai ? entra : a))
}

/** Leva o grupo de agora até `ideal`, passando os equipamentos de quem sai. */
function formar(e: EstadoJogo, ideal: Aluno[]): EstadoJogo {
  let s = e
  for (const entra of ideal) {
    if (s.grupo.includes(entra.id)) continue
    if (s.grupo.length < TAMANHO_GRUPO) { s = { ...s, grupo: [...s.grupo, entra.id] }; continue }
    const saem = grupoAtual(s).filter((a) => !ideal.some((b) => b.id === a.id))
    s = trocarLugares(s, (saem.find((a) => a.materia === entra.materia) ?? saem[0]!).id, entra.id)
  }
  return s
}

/**
 * Monta o grupo que se sai melhor no andar mais fundo já aberto: os mais fortes, com ou sem alguém de Runas na frente e de Alquimia na cura,
 * sempre com professor e aluno. Nunca piora: se nenhum é melhor que o de agora, devolve a mesma partida.
 */
export function montarMelhorGrupo(e: EstadoJogo): EstadoJogo {
  const fila = porForca(e.alunos)
  const [frente, cura] = (['runas', 'alquimia'] as const).map((m) => fila.filter((a) => a.materia === m).slice(0, 1))
  const ideais = new Map([[...frente!, ...cura!], frente!, cura!, []].map((base) => completar(fila, base)).map((l) => [l.map((a) => a.id).sort().join(), l]))
  const andar = andarLiberado(e)
  let melhor = e
  let nota: Nota | null = null
  // Os equipamentos mudam de mão a cada troca e podem abrir outra melhor; a nota só sobe, então isto acaba.
  for (let antes: EstadoJogo | null = null; antes !== melhor;) {
    antes = melhor
    for (const ideal of ideais.values()) {
      const s = formar(antes, ideal)
      if (s === antes || faltaNoGrupo(grupoAtual(s))) continue
      const n = notaNo(s, andar)
      if (melhorQue(n, nota ??= notaNo(e, andar))) [melhor, nota] = [s, n]
    }
  }
  return melhor
}

/**
 * Acerta partidas de antes de o grupo precisar de professor e aluno, mexendo o mínimo: ocupa uma vaga livre ou troca uma pessoa,
 * que vai para a reserva. Sem professor na academia, chega a Dona Quitéria. Quem entra sobe até o menor nível do grupo, para o
 * grupo não ficar mais fraco por uma regra nova. Se ele já está certo, devolve a mesma partida.
 */
export function acertarGrupo(e: EstadoJogo): EstadoJogo {
  const falta = faltaNoGrupo(grupoAtual(e))
  if (!falta) return e
  const grupo = [...grupoAtual(e)].sort((a, b) => poderDeCombate(b) - poderDeCombate(a))
  const nivel = Math.min(...grupo.map((a) => a.nivel))
  const serve = (a: Aluno) => !!a.heroi === (falta === 'professor')
  let s = e
  if (!s.alunos.some(serve)) {
    s = falta === 'professor' ? admitirProfessor(s, 'quiteria')
      : { ...s, alunos: [...s.alunos, criarAluno(`aluno-${s.alunos.length + 1}`, 'elementos', nivel, criarSorte(s.semente), s.alunos.map((a) => a.nome))] }
    if (!faltaNoGrupo(grupoAtual(s))) return s
  }
  const comEle = (entra: Aluno, sai?: Aluno) => {
    const pronto = { ...s, alunos: s.alunos.map((a) => (a.id === entra.id && a.nivel < nivel ? { ...a, nivel } : a)) }
    return sai ? trocarLugares(pronto, sai.id, entra.id) : { ...pronto, grupo: [...s.grupo, entra.id] }
  }
  // O mais forte do grupo fica; entre as outras trocas, vale a que se sai melhor no andar em que estavam.
  const saem = s.grupo.length < TAMANHO_GRUPO ? [undefined] : grupo.slice(1)
  return s.alunos.filter(serve).flatMap((entra) => saem.map((sai) => comEle(entra, sai)))
    .map((x) => ({ x, nota: notaNo(x, e.parada) })).reduce((a, b) => (melhorQue(b.nota, a.nota) ? b : a)).x
}
