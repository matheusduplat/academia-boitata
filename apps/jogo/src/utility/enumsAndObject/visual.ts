import type { Elemento, Materia, Raridade } from '@boitata/combate'

export const COR_ELEMENTO: Record<Elemento, string> = {
  fogo: '#ff8a4c', agua: '#5cbcff', vento: '#b4f3dc', vida: '#9be05f', sombra: '#bd9bff', neutro: '#f3ead7',
}
export const COR_MATERIA: Record<Materia, string> = { runas: '#6fb2ff', elementos: '#ff8163', alquimia: '#9be05f' }
export const COR_RARIDADE: Record<Raridade, string> = { comum: '#c9d8d4', incomum: '#9be05f', raro: '#5cbcff', epico: '#d59bff' }

export const numero = (n: number) => Math.round(n).toLocaleString('pt-BR')
export function duracao(segundos: number) {
  const h = Math.floor(segundos / 3600)
  const m = Math.floor((segundos % 3600) / 60)
  return h ? `${h} h ${m} min` : `${m} min`
}

const PELES = ['#8a5a3c', '#b97f58', '#6b4330', '#d2a27c', '#a56b48', '#5f3a28']
/** Tons bem mais escuros que qualquer pele, para o cabelo sempre aparecer. */
const CABELOS = ['#1c1216', '#2a1512', '#14141f', '#33170f', '#21101c']

/** Traços visuais fixos de cada aluno, iguais no retrato e na batalha. */
export function aparencia(id: string, nome: string) {
  let h = 7
  for (const c of id + nome) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0
  return { pele: PELES[h % 6]!, cabelo: CABELOS[(h >>> 4) % 5]!, penteado: (h >>> 8) % 4 }
}
