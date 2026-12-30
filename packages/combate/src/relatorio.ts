/** O que cada aluno fez na luta e, na derrota, o que mais pesou. */
import { NOME_RUNA } from './feiticos.ts'
import { ESPECIES } from './ruinas.ts'
import type { Materia, ResultadoBatalha } from './tipos.ts'

export interface Feito { id: string; nome: string; materia: Materia; dano: number; cura: number; escudo: number; recebido: number; caiu: boolean }
export type Motivo = 'resistencia' | 'corrupcao' | 'cura' | 'defesa' | 'quase' | 'forca'
export interface Relatorio { alunos: Feito[]; motivo?: { tipo: Motivo; texto: string } }

/** Parte do dano que precisa ter sido resistida para virar o motivo da derrota; ela já chega reduzida à metade. */
const RESISTIDO_DEMAIS = 0.25
const FALHAS_DEMAIS = 0.25
const QUASE = 0.75

export function relatar(r: ResultadoBatalha): Relatorio {
  const alunos: Feito[] = r.lutadores.filter((l) => l.lado === 'grupo' && l.materia && !l.dono)
    .map((l) => ({ id: l.id, nome: l.nome, materia: l.materia!, dano: 0, cura: 0, escudo: 0, recebido: 0, caiu: l.vida <= 0 }))
  const de = new Map(alunos.map((a) => [a.id, a]))
  const escudos = new Map<string, number>()
  let feiticos = 0, falhas = 0, total = 0, resistido = 0
  const quemResiste = new Map<string, number>()
  for (const ev of r.eventos) {
    if (ev.tipo === 'acao' && ev.feitico && de.has(ev.autor)) feiticos++
    else if (ev.tipo === 'descontrole') falhas++
    else if (ev.tipo === 'queda') { const a = de.get(ev.alvo); if (a) a.caiu = true }
    else if (ev.tipo === 'cura') { const a = de.get(ev.autor ?? ''); if (a) a.cura += ev.valor }
    else if (ev.tipo === 'escudo') {
      const a = de.get(ev.autor ?? '')
      if (a) a.escudo += Math.max(0, ev.escudo - (escudos.get(ev.alvo) ?? 0))
      escudos.set(ev.alvo, ev.escudo)
    } else if (ev.tipo === 'dano') {
      escudos.set(ev.alvo, ev.escudo)
      const ferido = de.get(ev.alvo)
      if (ferido) ferido.recebido += ev.valor
      const a = de.get(ev.autor ?? '')
      // O descontrole fere quem lançou; isso não é dano causado.
      if (!a || r.lutadores.find((l) => l.id === ev.alvo)?.lado !== 'inimigos') continue
      a.dano += ev.valor
      total += ev.valor
      if (ev.resistiu) { resistido += ev.valor; quemResiste.set(ev.alvo, (quemResiste.get(ev.alvo) ?? 0) + ev.valor) }
    }
  }
  if (r.vitoria) return { alunos }

  const tem = (m: Materia) => alunos.some((a) => a.materia === m)
  const pior = [...quemResiste].sort((a, b) => b[1] - a[1])[0]
  const especie = pior && r.lutadores.find((l) => l.id === pior[0])?.especie
  const motivo = (tipo: Motivo, texto: string) => ({ alunos, motivo: { tipo, texto } })
  if (especie && resistido > total * RESISTIDO_DEMAIS) return motivo('resistencia', `${ESPECIES[especie].nome} resiste a ${NOME_RUNA[ESPECIES[especie].resiste!]}, e seus feitiços renderam a metade. Troque as runas.`)
  if (feiticos > 4 && falhas > feiticos * FALHAS_DEMAIS) return motivo('corrupcao', 'A corrupção fez muitos feitiços falharem. O Laboratório e itens com Controle ajudam.')
  if (!tem('alquimia') && alunos.every((a) => a.cura === 0)) return motivo('cura', 'Faltou cura. Um aluno de Alquimia com um feitiço de cura muda a luta.')
  if (!tem('runas')) return motivo('defesa', 'Faltou defesa. Um aluno de Runas na frente segura a maior parte dos golpes.')
  if (r.progresso >= QUASE) return motivo('quase', 'Faltou pouco! Melhorar um item já pode bastar.')
  return motivo('forca', 'Os inimigos estão mais fortes que o grupo. Melhore itens ou treine em um andar anterior.')
}
