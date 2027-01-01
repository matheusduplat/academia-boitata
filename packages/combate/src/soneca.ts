import { repartirXp } from './alunos.ts'
import { RUNAS } from './feiticos.ts'
import { gerarItem } from './itens.ts'
import { batalhaDaExpedicao, concluirBatalha, iniciarExpedicao, seguir } from './expedicao.ts'
import { equiparMelhores } from './mochila.ts'
import { grupoAtual, sortear, type EstadoJogo } from './estado.ts'
import type { Item, Runa } from './tipos.ts'

/** Modo Soneca: com o jogo fechado, o grupo rende uma parte do que renderia aberto. */
export const PARTE_DA_SONECA = 0.3
export const SONECA_MAXIMA = 8 * 3600
const SONECA_MINIMA = 60
const MEDIDA_MAXIMA = 1800
/** Quantos andares o grupo volta ao vencer o último que alcançou; evita repetir sem parar o bônus de um chefe. */
const RECUO = 4
const HORAS_POR_ITEM = 1
const HORAS_POR_RUNA = 2
/** Caminhada e pausa entre uma luta e outra. */
export const ENTRE_LUTAS = 3
/** Tempo a mais depois de perder, para o jogador entender o que houve. */
export const PAUSA_DA_DERROTA = 0.8

export interface GanhoSoneca {
  segundos: number
  noLimite: boolean
  ouro: number
  xp: number
  itens: Item[]
  runas: Runa[]
  niveis: { nome: string; antes: number; depois: number }[]
  /** Quantos da reserva subiram de nível. */
  reserva: number
}

/**
 * Quanto o grupo ganharia com o jogo aberto por esse tempo, no ritmo que tem agora.
 * Joga até meia hora em uma cópia, com a força de agora e só nos andares já alcançados, e mantém a média.
 */
export function renderAberto(e: EstadoJogo, segundos: number) {
  const medida = Math.min(MEDIDA_MAXIMA, segundos)
  let s: EstadoJogo = { ...e, prova: null, itens: [] }
  let tempo = 0, ouro = 0, xp = 0
  for (;;) {
    if (s.expedicao?.fase !== 'lutando') s = s.expedicao ? seguir(s) : iniciarExpedicao(s)
    const luta = batalhaDaExpedicao(s.expedicao!)
    const dura = luta.duracao + ENTRE_LUTAS + (luta.vitoria ? 0 : PAUSA_DA_DERROTA)
    s = concluirBatalha(s, luta)
    // Mede com a força de agora: na conta, ninguém sobe de nível, ganha itens ou entra no grupo.
    s = { ...s, alunos: e.alunos, grupo: e.grupo, itens: [] }
    // Andares novos, só com o jogo aberto: quem vence a fronteira volta alguns andares e sobe de novo.
    if (s.maiorAndar > e.maiorAndar) s = { ...s, maiorAndar: e.maiorAndar, parada: Math.max(1, e.maiorAndar + 1 - RECUO), derrotas: 0, expedicao: null }
    // A última luta entra só pela parte que caberia no tempo.
    const parte = Math.min(1, (medida - tempo) / dura)
    ouro += s.ultima!.ouro * parte
    xp += s.ultima!.xp * parte
    tempo += dura
    if (tempo >= medida) return { ouro: (ouro * segundos) / medida, xp: (xp * segundos) / medida }
  }
}

/** Soma duas ausências quando o jogador saiu de novo sem fechar o aviso da primeira. */
export const juntarSonecas = (a: GanhoSoneca, b: GanhoSoneca): GanhoSoneca => ({
  segundos: a.segundos + b.segundos, noLimite: b.noLimite, ouro: a.ouro + b.ouro, xp: a.xp + b.xp, reserva: Math.max(a.reserva, b.reserva),
  itens: [...a.itens, ...b.itens], runas: [...a.runas, ...b.runas],
  niveis: [
    ...a.niveis.map((n) => ({ ...n, depois: b.niveis.find((m) => m.nome === n.nome)?.depois ?? n.depois })),
    ...b.niveis.filter((m) => !a.niveis.some((n) => n.nome === m.nome)),
  ],
})

export function receberSoneca(e: EstadoJogo, agora: number): { estado: EstadoJogo; ganho: GanhoSoneca | null } {
  const fora = Math.floor((agora - e.ultimaVez) / 1000)
  const estado = { ...e, ultimaVez: agora }
  if (fora < SONECA_MINIMA || e.maiorAndar === 0) return { estado, ganho: null }
  const segundos = Math.min(SONECA_MAXIMA, fora)
  const { semente, sorte } = sortear(e)
  const aberto = renderAberto(e, segundos)
  const xp = Math.round(aberto.xp * PARTE_DA_SONECA)
  const ouro = Math.round(aberto.ouro * PARTE_DA_SONECA)
  // Os achados são do último andar vencido, nunca de um andar novo.
  const andar = e.maiorAndar
  // A parte quebrada vira chance, para sonecas curtas não perderem nem ganharem a mais.
  const quantos = (horas: number) => Math.floor(segundos / 3600 / horas + sorte.proximo())
  const itens = Array.from({ length: quantos(HORAS_POR_ITEM) }, (_, i) => gerarItem(`item-${semente}-${i}`, andar, sorte))
  const runas = Array.from({ length: quantos(HORAS_POR_RUNA) }, () => sorte.escolher(andar >= 4 ? RUNAS : RUNAS.slice(0, 4)))

  const ids = new Set(e.grupo)
  const estoque = { ...e.runas }
  for (const r of runas) estoque[r]++
  const alunos = repartirXp(e.alunos, ids, xp)
  const novo = { ...estado, semente, ouro: e.ouro + ouro, runas: estoque, itens: [...e.itens, ...itens], alunos }
  return {
    estado: equiparMelhores(novo, itens.map((i) => i.id)),
    ganho: {
      segundos, noLimite: fora >= SONECA_MAXIMA, ouro, xp, itens, runas,
      reserva: alunos.filter((a, i) => !ids.has(a.id) && a.nivel > e.alunos[i]!.nivel).length,
      niveis: grupoAtual(e).map((a) => ({ nome: a.nome, antes: a.nivel, depois: alunos.find((b) => b.id === a.id)!.nivel })).filter((n) => n.depois > n.antes),
    },
  }
}
