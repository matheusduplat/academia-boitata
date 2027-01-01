import { MATERIAS } from './alunos.ts'
import { FEITICOS } from './feiticos.ts'
import { chegadas } from './herois.ts'
import type { EstadoJogo } from './estado.ts'
import type { Runa } from './tipos.ts'

export interface Meta {
  id: string
  titulo: string
  /** Onde o jogador resolve esta meta. */
  onde: 'batalha' | 'alunos' | 'escola'
  alvo: number
  atual: (e: EstadoJogo) => number
  premio: { ouro: number; runa?: Runa }
}

const maiorNivel = (e: EstadoJogo) => Math.max(...e.alunos.map((a) => a.nivel))

/** Professores achados nas Ruínas: não conta o do começo, nem quem chegou à academia antes de o andar dele ser vencido. */
const encontrados = (e: EstadoJogo) => chegadas(e.inicial).filter((c) => c.andar <= e.maiorAndar && e.alunos.some((a) => a.heroi === c.id)).length

export const METAS: readonly Meta[] = [
  { id: 'andar-3', titulo: 'Vença o andar 3', onde: 'batalha', alvo: 3, atual: (e) => e.maiorAndar, premio: { ouro: 30, runa: 'agua' } },
  { id: 'feiticos-5', titulo: 'Descubra 5 feitiços trocando runas', onde: 'alunos', alvo: 5, atual: (e) => e.descobertos.length, premio: { ouro: 40, runa: 'vento' } },
  { id: 'andar-5', titulo: 'Vença o Zelador no andar 5', onde: 'batalha', alvo: 5, atual: (e) => e.maiorAndar, premio: { ouro: 60, runa: 'fogo' } },
  { id: 'quarto-aluno', titulo: 'Tenha quatro pessoas na academia', onde: 'escola', alvo: 4, atual: (e) => e.alunos.length, premio: { ouro: 50, runa: 'vida' } },
  { id: 'nivel-6', titulo: 'Leve alguém ao nível 6', onde: 'alunos', alvo: 6, atual: maiorNivel, premio: { ouro: 80, runa: 'agua' } },
  { id: 'construcao', titulo: 'Construa algo na escola', onde: 'escola', alvo: 1, atual: (e) => Object.values(e.construcoes).reduce((s, n) => s + n, 0), premio: { ouro: 60, runa: 'vida' } },
  { id: 'melhoria-2', titulo: 'Melhore um item até +2', onde: 'alunos', alvo: 2, atual: (e) => Math.max(0, ...e.alunos.flatMap((a) => Object.values(a.equipamentos).map((i) => i?.melhoria ?? 0))), premio: { ouro: 80, runa: 'agua' } },
  { id: 'andar-9', titulo: 'Vença o andar 9', onde: 'batalha', alvo: 9, atual: (e) => e.maiorAndar, premio: { ouro: 100, runa: 'vento' } },
  { id: 'boitata', titulo: 'Vença o Boitatá', onde: 'batalha', alvo: 10, atual: (e) => e.maiorAndar, premio: { ouro: 200, runa: 'sombra' } },
  { id: 'heroi', titulo: 'Encontre um professor nas Ruínas', onde: 'batalha', alvo: 1, atual: encontrados, premio: { ouro: 100, runa: 'vida' } },
  { id: 'feiticos-15', titulo: 'Descubra 15 feitiços', onde: 'alunos', alvo: 15, atual: (e) => e.descobertos.length, premio: { ouro: 250, runa: 'sombra' } },
  { id: 'bonde', titulo: 'Vença o Bonde Fantasma, no andar 5 das Ladeiras', onde: 'batalha', alvo: 15, atual: (e) => e.maiorAndar, premio: { ouro: 400, runa: 'vento' } },
  { id: 'mula', titulo: 'Vença a Mula sem Cabeça', onde: 'batalha', alvo: 20, atual: (e) => e.maiorAndar, premio: { ouro: 900, runa: 'sombra' } },
  { id: 'mestre', titulo: 'Forme o primeiro Mestre', onde: 'alunos', alvo: 1, atual: (e) => e.alunos.filter((a) => a.mestre).length, premio: { ouro: 500, runa: 'sombra' } },
  { id: 'capitao', titulo: 'Vença o Capitão Náufrago, no andar 5 do Forte', onde: 'batalha', alvo: 25, atual: (e) => e.maiorAndar, premio: { ouro: 900, runa: 'fogo' } },
  { id: 'ipupiara', titulo: 'Vença o Ipupiara', onde: 'batalha', alvo: 30, atual: (e) => e.maiorAndar, premio: { ouro: 1800, runa: 'sombra' } },
  { id: 'tres-mestres', titulo: 'Forme um Mestre de cada matéria', onde: 'alunos', alvo: MATERIAS.length, atual: (e) => MATERIAS.filter((m) => e.alunos.some((a) => a.mestre && a.materia === m)).length, premio: { ouro: 400 } },
  { id: 'feiticos-todos', titulo: 'Complete o grimório', onde: 'alunos', alvo: FEITICOS.length, atual: (e) => e.descobertos.length, premio: { ouro: 600 } },
]

export const metaCumprida = (e: EstadoJogo, m: Meta) => m.atual(e) >= m.alvo

/** Metas prontas que ainda não renderam o prêmio. */
export const metasCumpridas = (e: EstadoJogo) => METAS.filter((m) => !e.metas.includes(m.id) && metaCumprida(e, m))

/** A meta em destaque: a primeira da lista que ainda falta. */
export function metaAtual(e: EstadoJogo): Meta | null {
  return METAS.find((m) => !e.metas.includes(m.id)) ?? null
}

export function receberMeta(e: EstadoJogo, id: string): EstadoJogo {
  const m = METAS.find((x) => x.id === id)
  if (!m || e.metas.includes(id) || !metaCumprida(e, m)) return e
  const runas = { ...e.runas }
  if (m.premio.runa) runas[m.premio.runa]++
  return { ...e, runas, ouro: e.ouro + m.premio.ouro, metas: [...e.metas, id] }
}

export const receberMetas = (e: EstadoJogo) => metasCumpridas(e).reduce((s, m) => receberMeta(s, m.id), e)
