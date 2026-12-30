import type { Elemento, Materia, Raridade } from '@boitata/combate'

export const COR_ELEMENTO: Record<Elemento, string> = {
  fogo: '#ff8a4c', agua: '#5cbcff', vento: '#b4f3dc', vida: '#9be05f', sombra: '#bd9bff', neutro: '#f3ead7',
}
export const COR_MATERIA: Record<Materia, string> = { runas: '#6fb2ff', elementos: '#ff8163', alquimia: '#9be05f', invocacao: '#ffc24a', ilusao: '#d59bff' }
/** Traje de cada matéria: tom claro, tom escuro e calça. */
export const TRAJE: Record<Materia, readonly [string, string, string]> = {
  runas: ['#4a7fd0', '#22427f', '#2c3f66'],
  elementos: ['#e0583c', '#8a2430', '#4b2a3a'],
  alquimia: ['#48a47c', '#1f5f4c', '#3f4a34'],
  invocacao: ['#d08f35', '#7a4a1c', '#4a3526'],
  ilusao: ['#9466cf', '#452a72', '#372a54'],
}
export const COR_RARIDADE: Record<Raridade, string> = { comum: '#c9d8d4', incomum: '#9be05f', raro: '#5cbcff', epico: '#d59bff' }

export const numero = (n: number) => Math.round(n).toLocaleString('pt-BR')
export function duracao(segundos: number) {
  const h = Math.floor(segundos / 3600)
  const m = Math.floor((segundos % 3600) / 60)
  return h ? `${h} h ${m} min` : `${m} min`
}

const PELES = ['#8a5a3c', '#b97f58', '#6b4330', '#d2a27c', '#a56b48', '#5f3a28']
/** Tons bem mais escuros que qualquer pele, para o cabelo sempre aparecer. */
const CABELOS = [['#1c1216', '#4a3340'], ['#2a1512', '#6b3a28'], ['#14141f', '#3a3f63'], ['#33170f', '#8a4526'], ['#21101c', '#5a2f52']] as const

/** Traços visuais fixos de cada aluno, iguais no retrato e na batalha. */
export function aparencia(id: string, nome: string) {
  let h = 7
  for (const c of id + nome) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0
  return { pele: PELES[h % 6]!, cabelo: CABELOS[(h >>> 4) % 5]![0], mecha: CABELOS[(h >>> 4) % 5]![1], penteado: (h >>> 8) % 4 }
}
