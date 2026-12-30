import type { Aluno, EspacosDeRuna, Feitico, HeroiId, Materia, Traco } from './tipos.ts'

export interface Heroi {
  nome: string
  titulo: string
  historia: string
  materia: Materia
  traco: Traco
  /** Andar que, vencido, faz o herói entrar para a academia. */
  andar: number
  runas: EspacosDeRuna
  feitico: Feitico
}

/** Um feitiço próprio sai a cada tantas ações, além do feitiço das runas. */
export const ACOES_DO_FEITICO_PROPRIO = 5

export const HEROIS: Record<HeroiId, Heroi> = {
  quiteria: {
    nome: 'Dona Quitéria', titulo: 'Cozinheira da academia', materia: 'alquimia', traco: 'sereno', andar: 4, runas: ['agua', 'vida', null],
    historia: 'Alimentou três gerações de alunos. Quando os porões acordaram, desceu com a panela na mão para buscar os que não voltaram para o jantar.',
    feitico: { id: 'proprio-quiteria', nome: 'Caldo Reforçado', descricao: 'Cura e protege o grupo todo.', elemento: 'vida', alvo: 'aliados', cura: 0.95, escudo: 0.7 },
  },
  zuri: {
    nome: 'Zuri das Marés', titulo: 'Guardiã da baía', materia: 'runas', traco: 'cauteloso', andar: 10, runas: ['agua', 'agua', null],
    historia: 'Filha de pescadores, prendeu uma onda dentro do escudo. Estava presa pelo Boitatá desde a noite em que a luz dele mudou de cor.',
    feitico: { id: 'proprio-zuri', nome: 'Maré Cheia', descricao: 'Um grande escudo para o grupo todo.', elemento: 'agua', alvo: 'aliados', escudo: 1.35 },
  },
  tico: {
    nome: 'Tico Assobio', titulo: 'Amigo dos bichos', materia: 'invocacao', traco: 'corajoso', andar: 14, runas: ['vento', 'vento', null],
    historia: 'Conhece cada gato e cada pardal da ladeira pelo nome. Dizem que aprendeu a assobiar com uma raposa que ninguém mais vê.',
    feitico: { id: 'proprio-tico', nome: 'Revoada', descricao: 'Pássaros atacam todos os inimigos e os deixam lentos.', elemento: 'vento', alvo: 'inimigos', dano: 1.25, lento: true },
  },
  icaro: {
    nome: 'Ícaro Lampião', titulo: 'Acendedor de lampiões', materia: 'elementos', traco: 'estudioso', andar: 17, runas: ['sombra', 'sombra', null],
    historia: 'Acendia os lampiões da cidade até a noite em que a própria sombra fugiu ladeira acima. Está atrás dela desde então.',
    feitico: { id: 'proprio-icaro', nome: 'Noite Acesa', descricao: 'Clarão que fere todos e ignora a Defesa.', elemento: 'sombra', alvo: 'inimigos', dano: 1.15, ignoraDefesa: true, corrupcao: 1 },
  },
  selma: {
    nome: 'Selma Espelho', titulo: 'Rainha do bloco fantasma', materia: 'ilusao', traco: 'ganancioso', andar: 20, runas: ['vento', 'sombra', null],
    historia: 'Seu bloco saiu numa terça de Carnaval e nunca terminou o desfile. Ela aprendeu a trocar de lugar com o próprio reflexo.',
    feitico: { id: 'proprio-selma', nome: 'Mil Reflexos', descricao: 'Fere todos os inimigos e os deixa vulneráveis.', elemento: 'neutro', alvo: 'inimigos', dano: 1.2, vulneravel: true },
  },
}
export const HEROI_IDS = Object.keys(HEROIS) as HeroiId[]

export function criarHeroi(id: HeroiId, nivel: number): Aluno {
  const h = HEROIS[id]
  const t = 1.04
  return {
    id: `heroi-${id}`, heroi: id, nome: h.nome, materia: h.materia, traco: h.traco, nivel, xp: 0, mestre: false, equipamentos: {}, runas: [...h.runas],
    talento: { vida: t, poder: t, defesa: t, velocidade: t, critico: t, controle: t },
  }
}
