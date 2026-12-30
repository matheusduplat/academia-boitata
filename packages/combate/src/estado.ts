/** O estado salvo do jogo e o que se lê direto dele. */
import { atributosDe, AURAS, criarAluno, MATERIAS_INICIAIS, mestresPorPoder, poderDeCombate } from './alunos.ts'
import { ESCOLA_VAZIA, type Construcoes } from './escola.ts'
import { feiticoDasRunas } from './feiticos.ts'
import type { Relatorio } from './relatorio.ts'
import { ANDARES } from './ruinas.ts'
import { criarSorte } from './sorte.ts'
import type { Aluno, EspacosDeRuna, HeroiId, Item, Runa } from './tipos.ts'

export const TAMANHO_GRUPO = 4

export interface Expedicao {
  /** Cópia feita no começo de cada luta: trocas de equipamento e runas valem na luta seguinte. */
  grupo: Aluno[]
  andar: number
  fase: 'lutando' | 'venceu' | 'perdeu'
  vidas: Record<string, number>
  corrupcao: number
  determinacao: number
  semente: number
}

/** O que a última luta rendeu. */
export interface Resultado { andar: number; vitoria: boolean; ouro: number; xp: number; itens: Item[]; runas: Runa[]; heroi?: HeroiId; relatorio?: Relatorio }

export interface EstadoJogo {
  versao: 1
  semente: number
  alunos: Aluno[]
  grupo: string[]
  ouro: number
  runas: Record<Runa, number>
  itens: Item[]
  descobertos: string[]
  maiorAndar: number
  /** Andar em que o grupo parou: a próxima expedição continua dele. */
  parada: number
  /** Derrotas seguidas no andar atual. */
  derrotas: number
  /** Metas cujo prêmio já foi recebido. */
  metas: string[]
  construcoes: Construcoes
  runasCompradas: number
  expedicao: Expedicao | null
  ultima: Resultado | null
  prova: { aluno: Aluno; semente: number } | null
  ultimaVez: number
}

export const sortear = (e: EstadoJogo) => {
  const semente = (Math.imul(e.semente, 1664525) + 1013904223) >>> 0
  return { semente, sorte: criarSorte(semente) }
}

export function novoJogo(semente: number, agora: number): EstadoJogo {
  const sorte = criarSorte(semente)
  const alunos: Aluno[] = []
  const iniciais: EspacosDeRuna[] = [['agua', 'agua', null], ['fogo', 'vento', null], ['agua', 'vida', null]]
  MATERIAS_INICIAIS.forEach((m, i) => alunos.push(criarAluno(`aluno-${i + 1}`, m, 1, sorte, alunos.map((a) => a.nome), iniciais[i])))
  return {
    versao: 1, semente, alunos,
    grupo: alunos.map((a) => a.id),
    ouro: 0,
    runas: { fogo: 1, agua: 0, vento: 1, vida: 1, sombra: 0 },
    itens: [],
    descobertos: alunos.map((a) => feiticoDasRunas(a.runas)!.feitico.id),
    maiorAndar: 0,
    parada: 1,
    derrotas: 0,
    metas: [],
    construcoes: ESCOLA_VAZIA,
    runasCompradas: 0,
    expedicao: null, ultima: null, prova: null, ultimaVez: agora,
  }
}

export const grupoAtual = (e: EstadoJogo) => e.grupo.map((id) => e.alunos.find((a) => a.id === id)!)
export const poderDoGrupo = (grupo: Aluno[]) => grupo.reduce((s, a) => s + poderDeCombate(a), 0)
export const andarLiberado = (e: EstadoJogo) => Math.min(ANDARES, e.maiorAndar + 1)

export const auraDoGrupo = (grupo: Aluno[]) => {
  const lider = mestresPorPoder(grupo)[0]
  return lider ? { lider, ...AURAS[lider.materia] } : null
}

export const vidaMaximaDe = (a: Aluno) => Math.round(atributosDe(a).vida)
