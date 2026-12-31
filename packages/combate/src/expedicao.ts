/** Descer andar por andar: começar, concluir a luta e seguir. */
import { ganharXp, mestresPorPoder } from './alunos.ts'
import { simularBatalha } from './batalha.ts'
import { efeitoDaEscola, type Construcoes } from './escola.ts'
import { andarLiberado, grupoAtual, sortear, TAMANHO_GRUPO, type EstadoJogo, type Expedicao } from './estado.ts'
import { feiticoDasRunas, RUNAS } from './feiticos.ts'
import { criarHeroi, HEROI_IDS, HEROIS } from './herois.ts'
import { gerarItem } from './itens.ts'
import { equiparMelhores } from './mochila.ts'
import { relatar } from './relatorio.ts'
import { ANDARES, localDo, ouroDoAndar, xpDoAndar } from './ruinas.ts'
import type { ResultadoBatalha } from './tipos.ts'

export const CORRUPCAO_POR_ANDAR = 6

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

const AMOSTRAS_DA_CHANCE = 12
/** Chance de o grupo de agora vencer o andar, de 0 a 1. Luta de verdade algumas vezes, então conta runas, itens e fraquezas. */
export function chanceDeVencer(e: EstadoJogo, andar: number): number {
  const grupo = grupoAtual(e)
  const corrupcao = corrupcaoAoChegar(e.construcoes, andar)
  const determinacao = andar === e.parada ? determinacaoDe(e.derrotas) : 0
  let vitorias = 0
  for (let i = 1; i <= AMOSTRAS_DA_CHANCE; i++) if (simularBatalha({ grupo, inimigos: localDo(andar).inimigos, andar, semente: i * 7919, corrupcao, determinacao }).vitoria) vitorias++
  return vitorias / AMOSTRAS_DA_CHANCE
}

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
    ultima: { andar: x.andar, vitoria: r.vitoria, ouro, xp, itens, runas, relatorio: relatar(r) },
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
  const grupo = grupoAtual(e)
  // Quem estava de pé pode ter saído do grupo; só com caídos não há luta.
  const alguemDePe = grupo.some((a) => (x.vidas[a.id] ?? 1) > 0)
  if (x.fase === 'perdeu' || localDo(x.andar).chefe || !alguemDePe) return iniciarExpedicao(e)
  const { semente } = sortear(e)
  return { ...e, semente, expedicao: { ...x, grupo, andar: x.andar + 1, fase: 'lutando', determinacao: 0, semente } }
}
