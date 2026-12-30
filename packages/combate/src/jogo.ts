import { AURAS, ANDAR_DA_MATERIA, MATERIAS_INICIAIS, NIVEL_DA_PROVA, atributosDe, criarAluno, ganharXp, mestresPorPoder, poderDeCombate, pontuar } from './alunos.ts'
import { simularBatalha } from './batalha.ts'
import { feiticoDasRunas, RUNAS } from './feiticos.ts'
import { ESCOLA_VAZIA, efeitoDaEscola, type Construcoes } from './escola.ts'
import { custoMelhoria, gerarItem, MELHORIA_MAXIMA, melhorado, precoDe, TIPOS_ITEM } from './itens.ts'
import { criarHeroi, HEROI_IDS, HEROIS } from './herois.ts'
import { ANDARES, ECO_DA_PROVA, localDo, ouroDoAndar, xpDoAndar } from './ruinas.ts'
import { criarSorte } from './sorte.ts'
import type { Aluno, EspacosDeRuna, HeroiId, Item, ResultadoBatalha, Runa, TipoItem } from './tipos.ts'

export const TAMANHO_GRUPO = 4
export const MAXIMO_ALUNOS = 8
export const CORRUPCAO_POR_ANDAR = 6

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
export interface Resultado { andar: number; vitoria: boolean; ouro: number; xp: number; itens: Item[]; runas: Runa[]; heroi?: HeroiId }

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

// ── Expedição ────────────────────────────────────────────────────────────────

export const corrupcaoAoChegar = (c: Construcoes, andar: number) => Math.round(CORRUPCAO_POR_ANDAR * efeitoDaEscola(c).corrupcao * (localDo(andar).andar - 1) * 10) / 10

/** Começa um andar do zero, com todos curados. */
export function iniciarExpedicao(e: EstadoJogo, andarInicial = e.parada): EstadoJogo {
  if (e.expedicao?.fase === 'lutando' || e.prova || e.grupo.length === 0) return e
  const { semente } = sortear(e)
  const andar = Math.max(1, Math.min(andarLiberado(e), Math.floor(andarInicial)))
  const derrotas = andar === e.parada ? e.derrotas : 0
  return {
    ...e, semente, parada: andar, derrotas,
    // Começar mais fundo já traz a corrupção dos andares de cima.
    expedicao: { grupo: grupoAtual(e), andar, fase: 'lutando', vidas: {}, corrupcao: corrupcaoAoChegar(e.construcoes, andar), determinacao: determinacaoDe(derrotas), semente },
  }
}

/** Cada derrota seguida no mesmo andar deixa o grupo mais determinado, até um limite. */
const PASSO_DETERMINACAO = 0.06
export const DETERMINACAO_MAXIMA = 0.6
export const determinacaoDe = (derrotas: number) => Math.min(DETERMINACAO_MAXIMA, derrotas * PASSO_DETERMINACAO)

export const batalhaDaExpedicao = (x: Expedicao): ResultadoBatalha =>
  simularBatalha({ grupo: x.grupo, inimigos: localDo(x.andar).inimigos, andar: x.andar, semente: x.semente, vidas: x.vidas, corrupcao: x.corrupcao, determinacao: x.determinacao })

/** Parte do prêmio do andar que uma derrota rende, conforme o quanto o grupo feriu os inimigos. */
const PREMIO_DA_DERROTA = 0.8

/** `luta` evita simular de novo quando quem chama já tem o resultado. */
export function concluirBatalha(e: EstadoJogo, luta?: ResultadoBatalha): EstadoJogo {
  const x = e.expedicao
  if (!x || x.fase !== 'lutando') return e
  const r = luta ?? batalhaDaExpedicao(x)
  const { semente, sorte } = sortear(e)
  const escola = efeitoDaEscola(e.construcoes)
  const aura = mestresPorPoder(x.grupo).find((m) => (r.vidas[m.id] ?? 0) > 0)?.materia
  const { chefe, descanso } = localDo(x.andar)
  const marco = r.vitoria && (chefe || descanso)
  const parte = r.vitoria ? 1 : PREMIO_DA_DERROTA * r.progresso
  const ganancia = x.grupo.some((a) => a.traco === 'ganancioso') ? 1.15 : 1
  const xp = Math.round(xpDoAndar(x.andar) * (marco ? (chefe ? 3 : 1.8) : 1) * escola.xp * parte)
  const ouro = Math.round(ouroDoAndar(x.andar) * (marco ? (chefe ? 4 : 2) : 1) * ganancia * sorte.entre(0.85, 1.15) * parte)
  const saque = 1 + (x.grupo.some((a) => a.materia === 'ilusao' && (r.vidas[a.id] ?? 0) > 0) ? 0.25 : 0) + (aura === 'ilusao' ? 0.2 : 0)
  const itens = marco || (r.vitoria && sorte.chance(0.3 * saque)) ? [gerarItem(`item-${semente}`, x.andar, sorte, chefe)] : []
  const runas = marco || (r.vitoria && sorte.chance(0.14 * saque)) ? [sorte.escolher(x.andar >= 4 ? RUNAS : RUNAS.slice(0, 4))] : []

  const ids = new Set(x.grupo.map((a) => a.id))
  const recupera = (descanso ? 0.45 : 0.1) + (aura === 'alquimia' ? 0.08 : 0) + escola.recuperacao
  const estoque = { ...e.runas }
  for (const n of runas) estoque[n]++
  const novo: EstadoJogo = {
    ...e, semente, runas: estoque,
    ouro: e.ouro + ouro,
    itens: [...e.itens, ...itens],
    alunos: e.alunos.map((a) => (ids.has(a.id) ? ganharXp(a, xp) : a)),
    maiorAndar: r.vitoria ? Math.max(e.maiorAndar, x.andar) : e.maiorAndar,
    parada: r.vitoria ? Math.min(ANDARES, x.andar + 1) : x.andar,
    derrotas: r.vitoria ? 0 : e.derrotas + 1,
    ultima: { andar: x.andar, vitoria: r.vitoria, ouro, xp, itens, runas },
    expedicao: {
      ...x, fase: r.vitoria ? 'venceu' : 'perdeu',
      corrupcao: Math.min(100, r.corrupcao + CORRUPCAO_POR_ANDAR * escola.corrupcao),
      // Quem caiu só se levanta quando o grupo recomeça um andar.
      vidas: Object.fromEntries(Object.entries(r.vidas).map(([id, v]) => [id, v > 0 ? Math.min(1, v + recupera) : 0])),
    },
  }
  return equiparMelhores(r.vitoria ? receberHeroi(novo) : novo, itens.map((n) => n.id))
}

/** O próximo herói cujo andar já foi vencido entra para a academia, no nível do grupo. */
function receberHeroi(e: EstadoJogo): EstadoJogo {
  const id = HEROI_IDS.find((h) => HEROIS[h].andar <= e.maiorAndar && !e.alunos.some((a) => a.heroi === h))
  if (!id) return e
  const heroi = criarHeroi(id, Math.max(1, Math.min(...grupoAtual(e).map((a) => a.nivel))))
  const feitico = feiticoDasRunas(heroi.runas)!.feitico.id
  return {
    ...e, alunos: [...e.alunos, heroi], ultima: { ...e.ultima!, heroi: id },
    grupo: e.grupo.length < TAMANHO_GRUPO ? [...e.grupo, heroi.id] : e.grupo,
    descobertos: e.descobertos.includes(feitico) ? e.descobertos : [...e.descobertos, feitico],
  }
}

/** Depois de cada luta: desce mais um andar ou, se perdeu, recomeça o mesmo. */
export function seguir(e: EstadoJogo): EstadoJogo {
  const x = e.expedicao
  if (!x || x.fase === 'lutando') return e
  if (x.fase === 'perdeu' || localDo(x.andar).chefe) return iniciarExpedicao(e)
  const { semente } = sortear(e)
  return { ...e, semente, expedicao: { ...x, grupo: grupoAtual(e), andar: x.andar + 1, fase: 'lutando', determinacao: 0, semente } }
}

// ── Prova de Mestre ──────────────────────────────────────────────────────────

export const prontoParaProva = (a: Aluno) => a.nivel >= NIVEL_DA_PROVA && !a.mestre
/** A prova acontece entre uma luta e outra. */
export const podeFazerProva = (e: EstadoJogo, a: Aluno) => prontoParaProva(a) && e.expedicao?.fase !== 'lutando' && !e.prova

export function iniciarProva(e: EstadoJogo, alunoId: string): EstadoJogo {
  const aluno = e.alunos.find((a) => a.id === alunoId)
  if (!aluno || !podeFazerProva(e, aluno)) return e
  const { semente } = sortear(e)
  return { ...e, semente, expedicao: null, prova: { aluno, semente } }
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

/**
 * Troca dois alunos de lugar. Entre a equipe e a reserva, quem entra também fica com os
 * equipamentos de quem sai que forem melhores que os seus. Dentro da equipe, só muda a ordem.
 */
export function trocarNoGrupo(e: EstadoJogo, idA: string, idB: string): EstadoJogo {
  const [i, j] = [e.grupo.indexOf(idA), e.grupo.indexOf(idB)]
  if (idA === idB || (i < 0 && j < 0)) return e
  if (i >= 0 && j >= 0) return { ...e, grupo: e.grupo.map((id) => (id === idA ? idB : id === idB ? idA : id)) }
  const [sai, entra] = i >= 0 ? [idA, idB] : [idB, idA]
  const quemSai = e.alunos.find((a) => a.id === sai)
  const quemEntra = e.alunos.find((a) => a.id === entra)
  if (!quemSai || !quemEntra) return e
  const [deixa, veste] = [{ ...quemSai.equipamentos }, { ...quemEntra.equipamentos }]
  for (const t of TIPOS_ITEM) {
    const item = deixa[t]
    if (!item || ganhoAoEquipar(quemEntra, item) <= 0) continue
    const antigo = veste[t]
    veste[t] = item
    if (antigo) deixa[t] = antigo
    else delete deixa[t]
  }
  return {
    ...e,
    grupo: e.grupo.map((id) => (id === sai ? entra : id)),
    alunos: e.alunos.map((a) => (a.id === sai ? { ...a, equipamentos: deixa } : a.id === entra ? { ...a, equipamentos: veste } : a)),
  }
}

/** Força própria, sem contar equipamentos, que passam de mão na troca. Aura de Mestre e feitiço de herói pesam um pouco mais. */
const forcaPropria = (a: Aluno) => poderDeCombate({ ...a, equipamentos: {} }) * (a.mestre ? 1.1 : 1) * (a.heroi ? 1.1 : 1)

/** Monta a equipe com alguém de Runas na frente, alguém de Alquimia na cura e os mais fortes que sobrarem. */
export function montarMelhorEquipe(e: EstadoJogo): EstadoJogo {
  const fila = [...e.alunos].sort((a, b) => forcaPropria(b) - forcaPropria(a))
  const base = (['runas', 'alquimia'] as const).map((m) => fila.find((a) => a.materia === m)).filter((a) => !!a)
  const ideal = [...base, ...fila.filter((a) => !base.includes(a))].slice(0, TAMANHO_GRUPO)
  let s = e
  for (const entra of ideal) {
    if (s.grupo.includes(entra.id)) continue
    if (s.grupo.length < TAMANHO_GRUPO) { s = alternarNoGrupo(s, entra.id); continue }
    const saem = grupoAtual(s).filter((a) => !ideal.some((b) => b.id === a.id))
    s = trocarNoGrupo(s, (saem.find((a) => a.materia === entra.materia) ?? saem[0]!).id, entra.id)
  }
  return s
}

export function melhorarEquipado(e: EstadoJogo, alunoId: string, tipo: TipoItem): EstadoJogo {
  const item = e.alunos.find((a) => a.id === alunoId)?.equipamentos[tipo]
  if (!item || (item.melhoria ?? 0) >= MELHORIA_MAXIMA || e.ouro < custoMelhoria(item)) return e
  return { ...e, ouro: e.ouro - custoMelhoria(item), alunos: trocarAluno(e, alunoId, (a) => ({ ...a, equipamentos: { ...a.equipamentos, [tipo]: melhorado(item) } })) }
}

export const materiaLiberada = (e: EstadoJogo, m: Aluno['materia']) => e.maiorAndar >= (ANDAR_DA_MATERIA[m] ?? 0)
/** Heróis não ocupam vaga nem encarecem a matrícula. */
export const matriculados = (e: EstadoJogo) => e.alunos.filter((a) => !a.heroi).length
export const custoRecrutar = (e: EstadoJogo) => 150 * (matriculados(e) - 2)
export function recrutar(e: EstadoJogo, materia: Aluno['materia']): EstadoJogo {
  if (!materiaLiberada(e, materia) || matriculados(e) >= MAXIMO_ALUNOS || e.ouro < custoRecrutar(e)) return e
  const { semente, sorte } = sortear(e)
  const nivel = Math.max(1, Math.min(...grupoAtual(e).map((a) => a.nivel)) - 2)
  const novo = criarAluno(`aluno-${e.alunos.length + 1}`, materia, nivel, sorte, e.alunos.map((a) => a.nome))
  return {
    ...e, semente, ouro: e.ouro - custoRecrutar(e), alunos: [...e.alunos, novo],
    grupo: e.grupo.length < TAMANHO_GRUPO ? [...e.grupo, novo.id] : e.grupo,
  }
}

export const podeMatricular = (e: EstadoJogo) => e.grupo.length < TAMANHO_GRUPO && e.alunos.length < TAMANHO_GRUPO && e.ouro >= custoRecrutar(e)
export const alunosProntosParaProva = (e: EstadoJogo) => e.alunos.filter(prontoParaProva).length

export const vidaMaximaDe = (a: Aluno) => Math.round(atributosDe(a).vida)
