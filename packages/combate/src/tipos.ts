export type Materia = 'runas' | 'elementos' | 'alquimia' | 'invocacao' | 'ilusao'
export type Runa = 'fogo' | 'agua' | 'vento' | 'vida' | 'sombra'
export type Elemento = Runa | 'neutro'
export type Raridade = 'comum' | 'incomum' | 'raro' | 'epico' | 'lendario'
/** Poder de um item lendário na luta. */
export type Dom = 'brasa' | 'pressa' | 'folego' | 'mare' | 'canto' | 'trilha'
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
  /** O jogador pediu para não vender. */
  travado?: boolean
}

export type HeroiId = 'quiteria' | 'zuri' | 'tico' | 'icaro' | 'selma'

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
  /** Preenchido só nos professores. */
  heroi?: HeroiId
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

export type EspecieInimigo =
  | 'rato' | 'morcego' | 'vela' | 'caixote' | 'zelador' | 'boitata'
  | 'gato' | 'lampiao' | 'cao' | 'pedra' | 'bonde' | 'mula'
  | 'siri' | 'gaivota' | 'polvora' | 'sentinela' | 'capitao' | 'ipupiara'
  | 'eco-runas' | 'eco-elementos' | 'eco-alquimia' | 'eco-invocacao' | 'eco-ilusao'

export interface Lutador {
  id: string
  nome: string
  lado: 'grupo' | 'inimigos'
  materia?: Materia
  especie?: EspecieInimigo
  mestre?: boolean
  heroi?: HeroiId
  /** Só nas criaturas invocadas: quem chamou e o elemento delas. */
  dono?: string
  elemento?: Elemento
  vida: number
  vidaMaxima: number
}

/** Em dano, cura e escudo, `autor` é quem causou; a criatura conta para quem a chamou. */
export type Evento = { t: number } & (
  | { tipo: 'aura'; lider: string | null; materia: Materia | null }
  | { tipo: 'acao'; autor: string; nome: string; feitico: boolean; elemento: Elemento; alvos: string[] }
  | { tipo: 'dano'; autor?: string; alvo: string; valor: number; critico: boolean; resistiu: boolean; fraqueza: boolean; vida: number; escudo: number; elemento: Elemento }
  | { tipo: 'cura'; autor?: string; alvo: string; valor: number; vida: number }
  | { tipo: 'escudo'; autor?: string; alvo: string; escudo: number }
  | { tipo: 'descontrole'; autor: string }
  | { tipo: 'esquiva'; alvo: string }
  | { tipo: 'invocar'; autor: string; alvo: string; vida: number }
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
  /** Parte da vida dos inimigos que o grupo tirou, de 0 a 1. */
  progresso: number
  /** Duração em segundos na velocidade normal. */
  duracao: number
}
