/** Qual grupo escolher: o botão que monta o melhor e o acerto de partidas antigas. As duas decisões lutam de verdade antes de trocar alguém. */
import { criarAluno, poderDeCombate } from './alunos.ts'
import { simularBatalha } from './batalha.ts'
import { andarLiberado, faltaNoGrupo, grupoAtual, poderDoGrupo, TAMANHO_GRUPO, type EstadoJogo } from './estado.ts'
import { corrupcaoAoChegar } from './expedicao.ts'
import { admitirProfessor, matriculados, MAXIMO_ALUNOS, trocarLugares } from './grupo.ts'
import { localDo } from './ruinas.ts'
import { criarSorte } from './sorte.ts'
import type { Aluno, Materia } from './tipos.ts'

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

/** Um professor com os alunos mais fortes, tendo ou não alguém das matérias de `base`; o próprio professor conta. */
function completar(professor: Aluno, fila: Aluno[], base: Materia[]): Aluno[] {
  const chave = base.flatMap((m) => (professor.materia === m ? [] : fila.find((a) => !a.heroi && a.materia === m) ?? []))
  return [professor, ...chave, ...fila.filter((a) => !a.heroi && !chave.includes(a))].slice(0, TAMANHO_GRUPO)
}

/** Leva o grupo de agora até `ideal`, passando os equipamentos de quem sai. */
function formar(e: EstadoJogo, ideal: Aluno[]): EstadoJogo {
  let s = e
  for (const entra of ideal) {
    if (s.grupo.includes(entra.id)) continue
    const saem = grupoAtual(s).filter((a) => !ideal.some((b) => b.id === a.id))
    s = saem.length ? trocarLugares(s, (saem.find((a) => a.materia === entra.materia) ?? saem[0]!).id, entra.id) : { ...s, grupo: [...s.grupo, entra.id] }
  }
  return s
}

/** Quantos professores o botão testa: cada um custa lutas de verdade. */
const PROFESSORES_TESTADOS = 3

/**
 * Monta o grupo que se sai melhor no andar mais fundo já aberto: os mais fortes, com ou sem alguém de Runas na frente e de Alquimia na cura,
 * sempre com um professor. Nunca piora: se nenhum é melhor que o de agora, devolve a mesma partida.
 */
export function montarMelhorGrupo(e: EstadoJogo): EstadoJogo {
  const fila = porForca(e.alunos)
  const bases: Materia[][] = [['runas', 'alquimia'], ['runas'], ['alquimia'], []]
  const professores = fila.filter((a) => a.heroi).slice(0, PROFESSORES_TESTADOS)
  const ideais = new Map(professores.flatMap((p) => bases.map((base) => completar(p, fila, base))).map((l) => [l.map((a) => a.id).sort().join(), l]))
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
 * Deixa um professor só no grupo. No lugar de cada outro entra um aluno da mesma matéria: o da reserva ou, se não houver, um que chega
 * de graça com o mesmo feitiço, para ninguém ficar mais fraco por uma regra nova. Fica o professor com quem o grupo se sai melhor.
 */
function deixarUmProfessor(e: EstadoJogo): EstadoJogo {
  const professores = grupoAtual(e).filter((a) => a.heroi)
  const nivel = Math.min(...grupoAtual(e).map((a) => a.nivel))
  const comEle = (fica: Aluno) => professores.filter((p) => p !== fica).reduce((s, sai) => {
    const reserva = porForca(s.alunos.filter((a) => !a.heroi && !s.grupo.includes(a.id)))
    const igual = reserva.find((a) => a.materia === sai.materia)
    const cabe = matriculados(s) < MAXIMO_ALUNOS
    const entra = igual ?? (cabe ? criarAluno(`aluno-${s.alunos.length + 1}`, sai.materia, nivel, criarSorte(s.semente + s.alunos.length), s.alunos.map((a) => a.nome), [...sai.runas]) : reserva[0]!)
    const alunos = s.alunos.includes(entra) ? s.alunos.map((a) => (a === entra && a.nivel < nivel ? { ...a, nivel } : a)) : [...s.alunos, entra]
    return trocarLugares({ ...s, alunos }, sai.id, entra.id)
  }, e)
  return professores.map(comEle).map((x) => ({ x, nota: notaNo(x, e.parada) })).reduce((a, b) => (melhorQue(b.nota, a.nota) ? b : a)).x
}

/**
 * Acerta partidas de antes de o grupo precisar de um professor e de algum aluno, mexendo o mínimo: ocupa uma vaga livre ou troca uma pessoa,
 * que vai para a reserva. Sem professor na academia, chega a Dona Quitéria. Quem entra sobe até o menor nível do grupo, para o
 * grupo não ficar mais fraco por uma regra nova. Se ele já está certo, devolve a mesma partida.
 */
export function acertarGrupo(e: EstadoJogo): EstadoJogo {
  const falta = faltaNoGrupo(grupoAtual(e))
  if (!falta) return e
  if (falta === 'demais') return deixarUmProfessor(e)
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
  const pronto = s.alunos.filter(serve).flatMap((entra) => saem.map((sai) => comEle(entra, sai)))
    .map((x) => ({ x, nota: notaNo(x, e.parada) })).reduce((a, b) => (melhorQue(b.nota, a.nota) ? b : a)).x
  return faltaNoGrupo(grupoAtual(pronto)) ? deixarUmProfessor(pronto) : pronto
}
