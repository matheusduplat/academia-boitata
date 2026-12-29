export type Materia = 'runas' | 'elementos' | 'alquimia'
export type Runa = 'fogo' | 'agua' | 'vento' | 'vida' | 'sombra'
export type Elemento = Runa | 'neutro'
export type Raridade = 'comum' | 'incomum' | 'raro' | 'epico'
export type TipoItem = 'cajado' | 'manto' | 'amuleto'
export type Traco = 'corajoso' | 'ganancioso' | 'cauteloso' | 'estudioso' | 'sereno'

export interface Atributos {
  vida: number
  poder: number
  defesa: number
  velocidade: number
  /** Chance em pontos percentuais. */
  critico: number
  controle: number
}
export type Atributo = keyof Atributos

export interface Item {
  id: string
  nome: string
  tipo: TipoItem
  raridade: Raridade
  nivel: number
  /** Bônus atual, já com as melhorias. */
  bonus: Partial<Atributos>
  /** Quantas vezes foi melhorado, de 0 a 5. */
  melhoria?: number
  /** Bônus original, guardado na primeira melhoria. */
  original?: Partial<Atributos>
}

export type EspacosDeRuna = [Runa | null, Runa | null, Runa | null]

export interface Aluno {
  id: string
  nome: string
  materia: Materia
  traco: Traco
  nivel: number
  xp: number
  /** Multiplicador de nascença por atributo, entre 0,95 e 1,05. */
  talento: Atributos
  runas: EspacosDeRuna
  equipamentos: Partial<Record<TipoItem, Item>>
  mestre: boolean
}

export type AlvoFeitico = 'inimigo' | 'inimigos' | 'aliado' | 'aliados'

export interface Feitico {
  id: string
  nome: string
  descricao: string
  elemento: Elemento
  alvo: AlvoFeitico
  /** Multiplicadores sobre o Poder mágico. */
  dano?: number
  cura?: number
  escudo?: number
  /** Parte do dano que volta como cura para quem lançou. */
  dreno?: number
  /** Dano por turno, sobre o Poder mágico, durante 3 turnos. */
  queima?: number
  lento?: boolean
  vulneravel?: boolean
  ignoraDefesa?: boolean
  corrupcao?: number
}

export interface Taticas {
  /** O grupo desce, volta e tenta de novo sem esperar comandos. */
  automatico: boolean
  /** Veste na hora o que achar de melhor. */
  equiparSozinho: boolean
  recuarSeAlguemCair: boolean
  /** Recua quando a vida média do grupo fica abaixo disto (%). */
  recuarComVidaAbaixoDe: number
  /** Só cura aliados abaixo disto (%). */
  curarAbaixoDe: number
}

export type EspecieInimigo =
  | 'rato' | 'morcego' | 'vela' | 'caixote' | 'zelador' | 'boitata'
  | 'eco-runas' | 'eco-elementos' | 'eco-alquimia'

export interface Lutador {
  id: string
  nome: string
  lado: 'grupo' | 'inimigos'
  materia?: Materia
  especie?: EspecieInimigo
  mestre?: boolean
  vida: number
  vidaMaxima: number
}

export type Evento = { t: number } & (
  | { tipo: 'aura'; lider: string | null; materia: Materia | null }
  | { tipo: 'acao'; autor: string; nome: string; feitico: boolean; elemento: Elemento; alvos: string[] }
  | { tipo: 'dano'; alvo: string; valor: number; critico: boolean; imune: boolean; vida: number; escudo: number; elemento: Elemento }
  | { tipo: 'cura'; alvo: string; valor: number; vida: number }
  | { tipo: 'escudo'; alvo: string; escudo: number }
  | { tipo: 'descontrole'; autor: string }
  | { tipo: 'queda'; alvo: string }
  | { tipo: 'fim'; vitoria: boolean }
)

export interface ResultadoBatalha {
  lutadores: Lutador[]
  eventos: Evento[]
  vitoria: boolean
  /** Fração de vida restante de cada membro do grupo. */
  vidas: Record<string, number>
  corrupcao: number
  /** Duração em segundos na velocidade normal. */
  duracao: number
}
