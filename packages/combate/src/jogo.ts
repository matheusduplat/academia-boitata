import { AURAS, MATERIAS, NIVEL_MAXIMO, atributosDe, criarAluno, ganharXp, mestresPorPoder, poderDeCombate, pontuar } from './alunos.ts'
import { simularBatalha } from './batalha.ts'
import { feiticoDasRunas, RUNAS } from './feiticos.ts'
import { ESCOLA_VAZIA, efeitoDaEscola, type Construcoes } from './escola.ts'
import { custoMelhoria, gerarItem, MELHORIA_MAXIMA, melhorado, precoDe } from './itens.ts'
import { ECO_DA_PROVA, ouroDoAndar, RUINA, xpDoAndar } from './ruinas.ts'
import { criarSorte } from './sorte.ts'
import type { Aluno, EspacosDeRuna, Item, ResultadoBatalha, Runa, Taticas, TipoItem } from './tipos.ts'

export const TAMANHO_GRUPO = 4
export const MAXIMO_ALUNOS = 8
export const CORRUPCAO_POR_ANDAR = 6
const OFFLINE_MINIMO = 60
export const OFFLINE_MAXIMO = 8 * 3600
/** Segundos por andar repetido enquanto o jogador está fora: cerca de um décimo do ritmo de quem joga. */
const OFFLINE_POR_ANDAR = 240

export interface Bolsa { ouro: number; xp: number; itens: Item[]; runas: Runa[] }

export interface Expedicao {
  /** Cópia feita na saída da escola: trocas de equipamento e runas só valem na próxima expedição. */
  grupo: Aluno[]
  andar: number
  fase: 'lutando' | 'decisao'
  vidas: Record<string, number>
  corrupcao: number
  semente: number
  curarAbaixoDe: number
  /** Construções no momento da saída. */
  construcoes: Construcoes
  bolsa: Bolsa
}

/** Depois de uma derrota, o grupo repete o andar anterior até ficar pronto para tentar de novo. */
export interface Treino {
  alvo: number
  /** Vitórias que ainda faltam antes da nova tentativa. */
  faltam: number
  derrotas: number
}

export interface Relatorio extends Bolsa {
  desfecho: 'recuo' | 'derrota' | 'concluida'
  andar: number
  /** Ouro deixado no porão numa derrota. */
  ouroPerdido: number
}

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
  treino: Treino | null
  /** Metas cujo prêmio já foi recebido. */
  metas: string[]
  construcoes: Construcoes
  runasCompradas: number
  taticas: Taticas
  expedicao: Expedicao | null
  relatorio: Relatorio | null
  prova: { aluno: Aluno; semente: number } | null
  ultimaVez: number
}

const bolsaVazia = (): Bolsa => ({ ouro: 0, xp: 0, itens: [], runas: [] })
const sortear = (e: EstadoJogo) => {
  const semente = (Math.imul(e.semente, 1664525) + 1013904223) >>> 0
  return { semente, sorte: criarSorte(semente) }
}

export function novoJogo(semente: number, agora: number): EstadoJogo {
  const sorte = criarSorte(semente)
  const alunos: Aluno[] = []
  const iniciais: EspacosDeRuna[] = [['agua', 'agua', null], ['fogo', 'vento', null], ['agua', 'vida', null]]
  MATERIAS.forEach((m, i) => alunos.push(criarAluno(`aluno-${i + 1}`, m, 1, sorte, alunos.map((a) => a.nome), iniciais[i])))
  return {
    versao: 1, semente, alunos,
    grupo: alunos.map((a) => a.id),
    ouro: 0,
    runas: { fogo: 1, agua: 0, vento: 1, vida: 1, sombra: 0 },
    itens: [],
    descobertos: alunos.map((a) => feiticoDasRunas(a.runas)!.feitico.id),
    maiorAndar: 0,
    parada: 1,
    treino: null,
    metas: [],
    construcoes: ESCOLA_VAZIA,
    runasCompradas: 0,
    taticas: { automatico: true, equiparSozinho: true, recuarSeAlguemCair: true, recuarComVidaAbaixoDe: 35, curarAbaixoDe: 70 },
    expedicao: null, relatorio: null, prova: null, ultimaVez: agora,
  }
}

export const grupoAtual = (e: EstadoJogo) => e.grupo.map((id) => e.alunos.find((a) => a.id === id)!)
export const poderDoGrupo = (grupo: Aluno[]) => grupo.reduce((s, a) => s + poderDeCombate(a), 0)
export const andarLiberado = (e: EstadoJogo) => Math.min(RUINA.andares, e.maiorAndar + 1)
/** De onde a próxima descida começa: do treino, se houver, ou de onde o grupo parou. */
export const proximoAndar = ({ treino, parada }: EstadoJogo) => (treino ? treino.alvo - (treino.faltam > 0 ? 1 : 0) : parada)
export const auraDoGrupo = (grupo: Aluno[]) => {
  const lider = mestresPorPoder(grupo)[0]
  return lider ? { lider, ...AURAS[lider.materia] } : null
}

// ── Expedição ────────────────────────────────────────────────────────────────

export const corrupcaoAoChegar = (c: Construcoes, andar: number) => Math.round(CORRUPCAO_POR_ANDAR * efeitoDaEscola(c).corrupcao * (andar - 1) * 10) / 10

export function iniciarExpedicao(e: EstadoJogo, andarInicial = proximoAndar(e)): EstadoJogo {
  if (e.expedicao || e.prova || e.grupo.length === 0) return e
  const { semente } = sortear(e)
  const andar = Math.max(1, Math.min(andarLiberado(e), Math.floor(andarInicial)))
  return {
    ...e, semente,
    expedicao: {
      grupo: grupoAtual(e), fase: 'lutando', vidas: {}, semente, bolsa: bolsaVazia(),
      curarAbaixoDe: e.taticas.curarAbaixoDe, construcoes: e.construcoes,
      // Começar mais fundo já traz a corrupção dos andares de cima.
      andar, corrupcao: corrupcaoAoChegar(e.construcoes, andar),
    },
  }
}

export function batalhaDaExpedicao(x: Expedicao): ResultadoBatalha {
  return simularBatalha({
    grupo: x.grupo, inimigos: RUINA.inimigos[x.andar - 1]!, andar: x.andar, semente: x.semente,
    vidas: x.vidas, corrupcao: x.corrupcao, curarAbaixoDe: x.curarAbaixoDe,
  })
}

function encerrar(e: EstadoJogo, x: Expedicao, desfecho: Relatorio['desfecho']): EstadoJogo {
  const { semente } = sortear(e)
  const { itens, runas } = x.bolsa
  const ouro = desfecho === 'derrota' ? Math.floor(x.bolsa.ouro / 2) : x.bolsa.ouro
  const estoque = { ...e.runas }
  for (const r of runas) estoque[r]++
  let treino = e.treino
  if (desfecho === 'derrota' && x.andar > 1) {
    const derrotas = treino?.alvo === x.andar ? treino.derrotas + 1 : 1
    treino = { alvo: x.andar, faltam: Math.min(1 + 2 * derrotas, 8), derrotas }
  }
  const novo: EstadoJogo = {
    ...e, semente, expedicao: null, treino,
    parada: desfecho === 'recuo' ? Math.min(RUINA.andares, x.andar + 1) : x.andar,
    ouro: e.ouro + ouro, itens: [...e.itens, ...itens], runas: estoque,
    relatorio: {
      desfecho, andar: x.andar, ouro, xp: x.bolsa.xp, itens, runas,
      ouroPerdido: x.bolsa.ouro - ouro,
    },
  }
  return e.taticas.equiparSozinho ? equiparMelhores(novo, itens.map((i) => i.id)) : novo
}

export function concluirBatalha(e: EstadoJogo): EstadoJogo {
  const x = e.expedicao
  if (!x || x.fase !== 'lutando') return e
  const r = batalhaDaExpedicao(x)
  if (!r.vitoria) return encerrar(e, { ...x, vidas: r.vidas }, 'derrota')

  const { semente, sorte } = sortear(e)
  const chefe = x.andar === RUINA.andares
  const marco = chefe || x.andar === RUINA.descanso
  const escola = efeitoDaEscola(x.construcoes)
  const xp = Math.round(xpDoAndar(x.andar) * (chefe ? 3 : marco ? 1.8 : 1) * escola.xp)
  const ganancia = x.grupo.some((a) => a.traco === 'ganancioso') ? 1.15 : 1
  const ouro = Math.round(ouroDoAndar(x.andar) * (chefe ? 4 : marco ? 2 : 1) * ganancia * sorte.entre(0.85, 1.15))
  const itens = marco || sorte.chance(0.3) ? [gerarItem(`item-${semente}`, x.andar, sorte, chefe)] : []
  const runas = marco || sorte.chance(0.14) ? [sorte.escolher(x.andar >= 4 ? RUNAS : RUNAS.slice(0, 4))] : []

  const ids = new Set(x.grupo.map((a) => a.id))
  const aura = mestresPorPoder(x.grupo).find((m) => (r.vidas[m.id] ?? 0) > 0)?.materia
  const recupera = (x.andar === RUINA.descanso ? 0.45 : 0.1) + (aura === 'alquimia' ? 0.08 : 0) + escola.recuperacao
  const depois: Expedicao = {
    ...x, fase: 'decisao', corrupcao: Math.min(100, r.corrupcao + CORRUPCAO_POR_ANDAR * escola.corrupcao),
    // Quem caiu só volta quando o grupo retorna à escola.
    vidas: Object.fromEntries(Object.entries(r.vidas).map(([id, v]) => [id, v > 0 ? Math.min(1, v + recupera) : 0])),
    bolsa: {
      ouro: x.bolsa.ouro + ouro, xp: x.bolsa.xp + xp,
      itens: [...x.bolsa.itens, ...itens], runas: [...x.bolsa.runas, ...runas],
    },
  }
  let treino = e.treino
  if (treino && x.andar >= treino.alvo) treino = null
  else if (treino && x.andar === treino.alvo - 1) treino = { ...treino, faltam: Math.max(0, treino.faltam - 1) }
  const novo: EstadoJogo = {
    ...e, semente, treino, maiorAndar: Math.max(e.maiorAndar, x.andar),
    alunos: e.alunos.map((a) => (ids.has(a.id) ? ganharXp(a, xp) : a)),
    expedicao: depois,
  }
  return chefe ? encerrar(novo, depois, 'concluida') : novo
}

export function avancar(e: EstadoJogo): EstadoJogo {
  const x = e.expedicao
  if (!x || x.fase !== 'decisao') return e
  const { semente } = sortear(e)
  return { ...e, semente, expedicao: { ...x, andar: x.andar + 1, fase: 'lutando', semente } }
}

export function recuar(e: EstadoJogo): EstadoJogo {
  return e.expedicao?.fase === 'decisao' ? encerrar(e, e.expedicao, 'recuo') : e
}

/** O que as táticas mandam fazer depois de um andar vencido; null deixa a escolha com o jogador. */
export function decisaoAutomatica(e: EstadoJogo): 'avancar' | 'recuar' | null {
  const x = e.expedicao
  if (!x || x.fase !== 'decisao' || !e.taticas.automatico) return null
  // No treino, volta a cada vitória para lutar sempre descansado.
  if (e.treino && x.andar < e.treino.alvo) return 'recuar'
  const vidas = x.grupo.map((a) => x.vidas[a.id] ?? 1)
  if (e.taticas.recuarSeAlguemCair && vidas.some((v) => v <= 0)) return 'recuar'
  const media = vidas.reduce((s, v) => s + v, 0) / vidas.length
  return media * 100 < e.taticas.recuarComVidaAbaixoDe ? 'recuar' : 'avancar'
}

// ── Prova de Mestre ──────────────────────────────────────────────────────────

export const prontoParaProva = (a: Aluno) => a.nivel >= NIVEL_MAXIMO && !a.mestre
export const podeFazerProva = (e: EstadoJogo, a: Aluno) => prontoParaProva(a) && !e.expedicao && !e.prova

export function iniciarProva(e: EstadoJogo, alunoId: string): EstadoJogo {
  const aluno = e.alunos.find((a) => a.id === alunoId)
  if (!aluno || !podeFazerProva(e, aluno)) return e
  const { semente } = sortear(e)
  return { ...e, semente, relatorio: null, prova: { aluno, semente } }
}

export const batalhaDaProva = (p: NonNullable<EstadoJogo['prova']>): ResultadoBatalha =>
  simularBatalha({ grupo: [p.aluno], inimigos: [ECO_DA_PROVA[p.aluno.materia]], andar: 1, semente: p.semente })

export function concluirProva(e: EstadoJogo): EstadoJogo {
  if (!e.prova) return e
  const passou = batalhaDaProva(e.prova).vitoria
  const id = e.prova.aluno.id
  return { ...e, prova: null, alunos: passou ? e.alunos.map((a) => (a.id === id ? { ...a, mestre: true } : a)) : e.alunos }
}

// ── Escola ───────────────────────────────────────────────────────────────────

const trocarAluno = (e: EstadoJogo, id: string, fn: (a: Aluno) => Aluno) => e.alunos.map((a) => (a.id === id ? fn(a) : a))

export function equipar(e: EstadoJogo, alunoId: string, itemId: string): EstadoJogo {
  const item = e.itens.find((i) => i.id === itemId)
  const aluno = e.alunos.find((a) => a.id === alunoId)
  if (!item || !aluno) return e
  const antigo = aluno.equipamentos[item.tipo]
  return {
    ...e,
    itens: [...e.itens.filter((i) => i.id !== itemId), ...(antigo ? [antigo] : [])],
    alunos: trocarAluno(e, alunoId, (a) => ({ ...a, equipamentos: { ...a.equipamentos, [item.tipo]: item } })),
  }
}

export const ganhoAoEquipar = (a: Aluno, item: Item) => Math.round(pontuar(item.bonus) - pontuar(a.equipamentos[item.tipo]?.bonus ?? {}))

/** Quantos itens guardados melhorariam alguém do grupo. */
export const melhoriasNaMochila = (e: EstadoJogo) => e.itens.filter((i) => grupoAtual(e).some((a) => ganhoAoEquipar(a, i) > 0)).length

/**
 * Distribui os itens guardados onde dão o maior ganho de Poder de Combate, só entre quem está no grupo.
 * Com `achados`, mexe apenas neles e no que eles substituírem, sem desfazer escolhas do jogador.
 */
export function equiparMelhores(e: EstadoJogo, achados?: string[]): EstadoJogo {
  const livres = achados && new Set(achados)
  let s = e
  for (;;) {
    let melhor: { aluno: string; item: string; ganho: number } | null = null
    for (const a of grupoAtual(s)) for (const i of s.itens) {
      if (livres && !livres.has(i.id)) continue
      const ganho = ganhoAoEquipar(a, i)
      if (ganho > (melhor?.ganho ?? 0)) melhor = { aluno: a.id, item: i.id, ganho }
    }
    if (!melhor) return s
    const { aluno, item } = melhor
    const antigo = s.alunos.find((a) => a.id === aluno)!.equipamentos[s.itens.find((i) => i.id === item)!.tipo]
    if (antigo) livres?.add(antigo.id)
    s = equipar(s, melhor.aluno, melhor.item)
  }
}

export function vender(e: EstadoJogo, ids: string[]): EstadoJogo {
  const vendidos = e.itens.filter((i) => ids.includes(i.id))
  return { ...e, itens: e.itens.filter((i) => !ids.includes(i.id)), ouro: e.ouro + vendidos.reduce((s, i) => s + precoDe(i), 0) }
}

export function encaixarRuna(e: EstadoJogo, alunoId: string, espaco: 0 | 1 | 2, runa: Runa | null): EstadoJogo {
  const aluno = e.alunos.find((a) => a.id === alunoId)
  if (!aluno || (runa && e.runas[runa] <= 0)) return e
  const antiga = aluno.runas[espaco]
  const estoque = { ...e.runas }
  if (antiga) estoque[antiga]++
  if (runa) estoque[runa]--
  const runas = [...aluno.runas] as EspacosDeRuna
  runas[espaco] = runa
  const id = feiticoDasRunas(runas)?.feitico.id
  return {
    ...e, runas: estoque,
    alunos: trocarAluno(e, alunoId, (a) => ({ ...a, runas })),
    descobertos: id && !e.descobertos.includes(id) ? [...e.descobertos, id] : e.descobertos,
  }
}

export function alternarNoGrupo(e: EstadoJogo, alunoId: string): EstadoJogo {
  if (e.grupo.includes(alunoId)) return e.grupo.length > 1 ? { ...e, grupo: e.grupo.filter((i) => i !== alunoId) } : e
  return e.grupo.length < TAMANHO_GRUPO ? { ...e, grupo: [...e.grupo, alunoId] } : e
}

export function melhorarEquipado(e: EstadoJogo, alunoId: string, tipo: TipoItem): EstadoJogo {
  const item = e.alunos.find((a) => a.id === alunoId)?.equipamentos[tipo]
  if (!item || (item.melhoria ?? 0) >= MELHORIA_MAXIMA || e.ouro < custoMelhoria(item)) return e
  return { ...e, ouro: e.ouro - custoMelhoria(item), alunos: trocarAluno(e, alunoId, (a) => ({ ...a, equipamentos: { ...a.equipamentos, [tipo]: melhorado(item) } })) }
}

export const custoRecrutar = (e: EstadoJogo) => 150 * (e.alunos.length - 2)
export function recrutar(e: EstadoJogo, materia: Aluno['materia']): EstadoJogo {
  if (e.alunos.length >= MAXIMO_ALUNOS || e.ouro < custoRecrutar(e)) return e
  const { semente, sorte } = sortear(e)
  const nivel = Math.max(1, Math.min(...grupoAtual(e).map((a) => a.nivel)) - 2)
  const novo = criarAluno(`aluno-${e.alunos.length + 1}`, materia, nivel, sorte, e.alunos.map((a) => a.nome))
  return {
    ...e, semente, ouro: e.ouro - custoRecrutar(e), alunos: [...e.alunos, novo],
    grupo: e.grupo.length < TAMANHO_GRUPO ? [...e.grupo, novo.id] : e.grupo,
  }
}

export const podeMatricular = (e: EstadoJogo) => e.alunos.length < TAMANHO_GRUPO && e.ouro >= custoRecrutar(e)
export const alunosProntosParaProva = (e: EstadoJogo) => e.alunos.filter(prontoParaProva).length

// ── Offline ──────────────────────────────────────────────────────────────────

export interface GanhoOffline { segundos: number; ouro: number; xp: number; andar: number }

/** Repete o maior andar comum já vencido, sem risco e sem itens. */
export function receberOffline(e: EstadoJogo, agora: number): { estado: EstadoJogo; ganho: GanhoOffline | null } {
  const segundos = Math.min(OFFLINE_MAXIMO, Math.floor((agora - e.ultimaVez) / 1000))
  const estado = { ...e, ultimaVez: agora }
  if (segundos < OFFLINE_MINIMO || e.maiorAndar === 0) return { estado, ganho: null }
  const andar = Math.min(e.maiorAndar, RUINA.andares - 1)
  const vezes = segundos / OFFLINE_POR_ANDAR
  const xp = Math.round(xpDoAndar(andar) * vezes)
  const ouro = Math.round(ouroDoAndar(andar) * vezes)
  const ids = new Set(e.grupo)
  return {
    estado: { ...estado, ouro: e.ouro + ouro, alunos: e.alunos.map((a) => (ids.has(a.id) ? ganharXp(a, xp) : a)) },
    ganho: { segundos, ouro, xp, andar },
  }
}

export const vidaMaximaDe = (a: Aluno) => Math.round(atributosDe(a).vida)
