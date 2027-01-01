/** O estado salvo do jogo e o que se lê direto dele. */
import { ATRIBUTOS, atributosDe, AURAS, criarAluno, mestresPorPoder, NOME_MATERIA, poderDeCombate, TRACOS } from './alunos.ts'
import { ESCOLA_VAZIA, type Construcoes } from './escola.ts'
import { feiticoDasRunas, RUNAS } from './feiticos.ts'
import { criarHeroi, HEROIS, inicioDe, INICIOS } from './herois.ts'
import { NOME_RARIDADE, NOME_TIPO } from './itens.ts'
import type { Relatorio } from './relatorio.ts'
import { ANDARES } from './ruinas.ts'
import { criarSorte } from './sorte.ts'
import type { Aluno, HeroiId, Item, Runa } from './tipos.ts'

export const TAMANHO_GRUPO = 4

export interface Expedicao {
  /** Cópia feita no começo de cada luta: trocas de equipamento e runas valem na luta seguinte. */
  grupo: Aluno[]
  andar: number
  fase: 'lutando' | 'venceu' | 'perdeu'
  vidas: Record<string, number>
  corrupcao: number
  semente: number
}

/** O que a última luta rendeu. */
export interface Resultado { andar: number; vitoria: boolean; ouro: number; xp: number; itens: Item[]; runas: Runa[]; heroi?: HeroiId; /** Quem foi achado pelo caminho. */ aluno?: string; relatorio?: Relatorio }

export interface EstadoJogo {
  versao: 1
  semente: number
  alunos: Aluno[]
  grupo: string[]
  /** Professor escolhido no começo. Partidas de antes da escolha não têm. */
  inicial?: HeroiId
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
  /** O jogador deixou o jogo trocar equipamentos pelos achados. Sem isto, um achado só ocupa lugar vazio. */
  equiparSozinho?: boolean
  expedicao: Expedicao | null
  ultima: Resultado | null
  prova: { aluno: Aluno; semente: number } | null
  ultimaVez: number
}

export const sortear = (e: EstadoJogo) => {
  const semente = (Math.imul(e.semente, 1664525) + 1013904223) >>> 0
  return { semente, sorte: criarSorte(semente) }
}

export function novoJogo(semente: number, agora: number, inicial: HeroiId = INICIOS[0]!.id): EstadoJogo {
  const sorte = criarSorte(semente)
  const inicio = inicioDe(inicial)
  const alunos: Aluno[] = [{ ...criarHeroi(inicio.id, 1), runas: [...inicio.runas] }]
  inicio.alunos.forEach(({ materia, runas }, i) => alunos.push(criarAluno(`aluno-${i + 1}`, materia, 1, sorte, alunos.map((a) => a.nome), [...runas])))
  return {
    versao: 1, semente, alunos, inicial: inicio.id,
    grupo: alunos.map((a) => a.id),
    ouro: 0,
    runas: { fogo: 1, agua: 0, vento: 1, vida: 1, sombra: 0 },
    itens: [],
    descobertos: [...new Set(alunos.map((a) => feiticoDasRunas(a.runas)!.feitico.id))],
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
/** O que quebra a regra do grupo: falta professor, falta aluno ou há mais de um professor. */
export type ErroDoGrupo = 'professor' | 'aluno' | 'demais'
/** A regra do grupo, em um lugar só: exatamente um professor e pelo menos um aluno. Devolve null se está certo. */
export function faltaNoGrupo(grupo: Aluno[]): ErroDoGrupo | null {
  const professores = grupo.filter((a) => a.heroi).length
  return professores === 0 ? 'professor' : professores === grupo.length ? 'aluno' : professores > 1 ? 'demais' : null
}
export const poderDoGrupo = (grupo: Aluno[]) => grupo.reduce((s, a) => s + poderDeCombate(a), 0)
export const andarLiberado = (e: EstadoJogo) => Math.min(ANDARES, e.maiorAndar + 1)

export const auraDoGrupo = (grupo: Aluno[]) => {
  const lider = mestresPorPoder(grupo)[0]
  return lider ? { lider, ...AURAS[lider.materia] } : null
}

export const vidaMaximaDe = (a: Aluno) => Math.round(atributosDe(a).vida)

type Solto = Record<string, unknown>
const objeto = (x: unknown): x is Solto => typeof x === 'object' && x !== null && !Array.isArray(x)
const numeroBom = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0
const inteiro = (x: unknown) => numeroBom(x) && Number.isInteger(x)
const umDe = (x: unknown, opcoes: object) => typeof x === 'string' && Object.hasOwn(opcoes, x)
const listaDe = (x: unknown, serve: (y: unknown) => boolean) => Array.isArray(x) && x.every(serve)
const texto = (x: unknown) => typeof x === 'string'
const runaBoa = (x: unknown) => (RUNAS as readonly unknown[]).includes(x)

const itemValido = (x: unknown) => objeto(x) && texto(x.id) && texto(x.nome) && umDe(x.tipo, NOME_TIPO) && umDe(x.raridade, NOME_RARIDADE) && numeroBom(x.nivel)
  && objeto(x.bonus) && Object.values(x.bonus).every(numeroBom)

const alunoValido = (x: unknown) => objeto(x) && texto(x.id) && texto(x.nome) && umDe(x.materia, NOME_MATERIA) && umDe(x.traco, TRACOS)
  && inteiro(x.nivel) && Number(x.nivel) >= 1 && numeroBom(x.xp) && (x.heroi === undefined || umDe(x.heroi, HEROIS))
  && objeto(x.talento) && ATRIBUTOS.every((a) => numeroBom((x.talento as Solto)[a]))
  && listaDe(x.runas, (r) => r === null || runaBoa(r)) && (x.runas as unknown[]).length === 3
  && objeto(x.equipamentos) && Object.entries(x.equipamentos).every(([t, i]) => umDe(t, NOME_TIPO) && (i == null || itemValido(i)))

const semRepetir = (l: unknown[]) => new Set(l).size === l.length

/** Se dá para jogar com o que foi lido de um salvo. O que só versões antigas não tinham pode faltar. */
export function partidaValida(x: unknown): boolean {
  if (!objeto(x)) return false
  const { alunos, grupo, runas, construcoes } = x
  if (!listaDe(alunos, alunoValido) || !listaDe(grupo, texto)) return false
  const ids = (alunos as Aluno[]).map((a) => a.id)
  const doGrupo = grupo as string[]
  return semRepetir(ids) && semRepetir(doGrupo) && doGrupo.length >= 1 && doGrupo.length <= TAMANHO_GRUPO && doGrupo.every((id) => ids.includes(id))
    && numeroBom(x.ouro) && objeto(runas) && RUNAS.every((r) => inteiro(runas[r])) && listaDe(x.itens, itemValido) && listaDe(x.descobertos, texto)
    && inteiro(x.maiorAndar) && numeroBom(x.semente) && numeroBom(x.ultimaVez)
    && (x.inicial == null || INICIOS.some((i) => i.id === x.inicial))
    && (x.parada == null || inteiro(x.parada)) && (x.metas == null || listaDe(x.metas, texto)) && (x.runasCompradas == null || inteiro(x.runasCompradas))
    && (construcoes == null || (objeto(construcoes) && Object.keys(ESCOLA_VAZIA).every((c) => inteiro(construcoes[c]))))
}

const expedicaoBoa = (x: unknown) => objeto(x) && listaDe(x.grupo, alunoValido) && (x.grupo as unknown[]).length > 0 && inteiro(x.andar) && umDe(x.fase, { lutando: 1, venceu: 1, perdeu: 1 })
  && objeto(x.vidas) && Object.values(x.vidas).every(numeroBom) && numeroBom(x.corrupcao) && numeroBom(x.semente)
const ultimaBoa = (x: unknown) => objeto(x) && inteiro(x.andar) && numeroBom(x.ouro) && numeroBom(x.xp) && listaDe(x.itens, itemValido) && listaDe(x.runas, runaBoa)
  && (x.relatorio === undefined || (objeto(x.relatorio) && Array.isArray(x.relatorio.alunos)))

/** Se uma partida válida já tem tudo da versão atual; se não, precisa ser completada antes de abrir. */
export const partidaCompleta = (x: EstadoJogo): boolean =>
  !!x.parada && !!x.metas && !!x.construcoes && x.runasCompradas != null && inteiro(x.derrotas)
  && (x.expedicao == null || expedicaoBoa(x.expedicao)) && (x.ultima == null || ultimaBoa(x.ultima))
  && (x.prova == null || (alunoValido(x.prova.aluno) && numeroBom(x.prova.semente)))
