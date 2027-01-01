import type { Elemento, HeroiId, Materia, Raridade } from '@boitata/combate'

export const COR_ELEMENTO: Record<Elemento, string> = {
  fogo: '#ff8a4c', agua: '#5cbcff', vento: '#b4f3dc', vida: '#9be05f', sombra: '#bd9bff', neutro: '#f3ead7',
}
export const COR_MATERIA: Record<Materia, string> = { runas: '#6fb2ff', elementos: '#ff8163', alquimia: '#9be05f', invocacao: '#ffc24a', ilusao: '#d59bff' }
/** Para nomes em letra pequena: o vermelho de Elementos precisa ser mais claro para dar leitura. */
export const COR_TEXTO_MATERIA: Record<Materia, string> = { ...COR_MATERIA, elementos: '#ff9379' }
/** Traje de cada matéria: tom claro, tom escuro e calça. */
export const TRAJE: Record<Materia, readonly [string, string, string]> = {
  runas: ['#4a7fd0', '#22427f', '#2c3f66'],
  elementos: ['#e0583c', '#8a2430', '#4b2a3a'],
  alquimia: ['#48a47c', '#1f5f4c', '#3f4a34'],
  invocacao: ['#d08f35', '#7a4a1c', '#4a3526'],
  ilusao: ['#9466cf', '#452a72', '#372a54'],
}
export const COR_RARIDADE: Record<Raridade, string> = { comum: '#c9d8d4', incomum: '#9be05f', raro: '#5cbcff', epico: '#d59bff', lendario: '#ffb640' }

/** O + 0 evita "-0" quando um valor negativo arredonda para zero. */
export const numero = (n: number) => (Math.round(n) + 0).toLocaleString('pt-BR')
export function duracao(segundos: number) {
  const h = Math.floor(segundos / 3600)
  const m = Math.floor((segundos % 3600) / 60)
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`
}

const PELES = { clara: ['#f3cfae', '#e9bd95', '#f0c4a4'], media: ['#d9a77c', '#c98f63', '#cf9a78'], escura: ['#a56b48', '#8a5a3c', '#6b4330'] } as const
type Tom = keyof typeof PELES
/** Ordem de matrícula: garante que a turma tenha tons variados, em vez de depender da sorte. */
const TURMA: Tom[] = ['media', 'clara', 'escura', 'clara', 'media', 'clara', 'escura', 'media']
const CABELOS = [['#1c1216', '#4a3340'], ['#2a1512', '#6b3a28'], ['#14141f', '#3a3f63'], ['#33170f', '#8a4526'], ['#21101c', '#5a2f52']] as const
/** Cabelos claros só combinam com peles em que ainda aparecem bem. */
const CABELOS_CLAROS = [['#a8702c', '#e6b45e'], ['#94401c', '#d9783a'], ['#5a3420', '#9a6238']] as const

/** Traços visuais fixos de cada aluno, iguais no retrato e na batalha. */
/** Heróis têm rosto e roupa próprios. */
const HEROIS_VISUAL: Record<HeroiId, { pele: string; cabelo: string; mecha: string; penteado: number; traje: readonly [string, string, string]; capa: string }> = {
  quiteria: { pele: '#b0774f', cabelo: '#4a4650', mecha: '#a9a4b3', penteado: 2, traje: ['#f4ead6', '#b98f5e', '#7a4a3a'], capa: '#e0453a' },
  zuri: { pele: '#5f3a28', cabelo: '#17343f', mecha: '#2f8fa8', penteado: 3, traje: ['#38b6c4', '#135a72', '#1d3f56'], capa: '#7fe6dc' },
  tico: { pele: '#e3b083', cabelo: '#3a1c12', mecha: '#a5542c', penteado: 1, traje: ['#8fc24e', '#3f7030', '#5a4326'], capa: '#ffcf5a' },
  icaro: { pele: '#f0cba6', cabelo: '#1a1626', mecha: '#5b4a86', penteado: 0, traje: ['#4a4568', '#1f1c33', '#26223a'], capa: '#ffb347' },
  selma: { pele: '#d9a77c', cabelo: '#4a1240', mecha: '#d0459a', penteado: 1, traje: ['#ff6fb5', '#8a1f6a', '#5a1f5c'], capa: '#ffe08a' },
}
const idDoHeroi = (id: string) => (id.startsWith('heroi-') ? (id.slice(6) as HeroiId) : null)
export const trajeDe = (id: string, materia: Materia) => { const h = idDoHeroi(id); return h ? HEROIS_VISUAL[h].traje : TRAJE[materia] }
export const corDaCapa = (id: string, materia: Materia) => { const h = idDoHeroi(id); return h ? HEROIS_VISUAL[h].capa : COR_MATERIA[materia] }

export function aparencia(id: string, nome: string) {
  const h_ = idDoHeroi(id)
  if (h_) return HEROIS_VISUAL[h_]
  let h = 7
  for (const c of id + nome) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0
  const vez = Number(id.match(/^aluno-(\d+)$/)?.[1] ?? 0)
  const tom = vez ? TURMA[(vez - 1) % TURMA.length]! : (['clara', 'media', 'escura'] as const)[(h >>> 12) % 3]!
  const cabelos = tom === 'clara' ? [...CABELOS_CLAROS, ...CABELOS.slice(0, 3)] : tom === 'media' ? [...CABELOS, CABELOS_CLAROS[2]] : CABELOS
  const [cabelo, mecha] = cabelos[(h >>> 4) % cabelos.length]!
  return { pele: PELES[tom][h % 3]!, cabelo, mecha, penteado: (h >>> 8) % 4 }
}
