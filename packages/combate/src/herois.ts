import type { Aluno, EspacosDeRuna, Feitico, HeroiId, Materia, Traco } from './tipos.ts'

/** No jogo aparecem como professores. O nome no código ficou "herói" porque está no progresso salvo. */
export interface Heroi {
  nome: string
  cargo: 'Professor' | 'Professora'
  /** Como é conhecido na cidade. */
  titulo: string
  /** Serve tanto para quem começa com ele quanto para quem o encontra nas Ruínas. A primeira frase aparece sozinha na escolha do começo. */
  historia: string
  materia: Materia
  traco: Traco
  /** Andar que, vencido, faz o professor entrar para a academia, em partidas de antes da escolha do professor. */
  andar: number
  runas: EspacosDeRuna
  feitico: Feitico
}

/** Um feitiço próprio sai a cada tantas ações, além do feitiço das runas. */
export const ACOES_DO_FEITICO_PROPRIO = 5

export const HEROIS: Record<HeroiId, Heroi> = {
  quiteria: {
    nome: 'Dona Quitéria', cargo: 'Professora', titulo: 'Cozinheira da academia', materia: 'alquimia', traco: 'sereno', andar: 4, runas: ['agua', 'vida', null],
    historia: 'Ensina Alquimia na cozinha da academia há três gerações. Quando os porões acordaram, desceu com a panela na mão para buscar os alunos que não voltaram para o jantar.',
    feitico: { id: 'proprio-quiteria', nome: 'Caldo Reforçado', descricao: 'Cura e protege o grupo todo.', elemento: 'vida', alvo: 'aliados', cura: 0.95, escudo: 0.7 },
  },
  zuri: {
    nome: 'Zuri das Marés', cargo: 'Professora', titulo: 'Guardiã da baía', materia: 'runas', traco: 'cauteloso', andar: 10, runas: ['agua', 'agua', null],
    historia: 'Filha de pescadores, prendeu uma onda dentro do escudo e ensina a fazer igual. Na noite em que a luz do Boitatá mudou de cor, foi a primeira a descer para ver o que era.',
    feitico: { id: 'proprio-zuri', nome: 'Maré Cheia', descricao: 'Um grande escudo para o grupo todo.', elemento: 'agua', alvo: 'aliados', escudo: 1.35 },
  },
  tico: {
    nome: 'Tico Assobio', cargo: 'Professor', titulo: 'Amigo dos bichos', materia: 'invocacao', traco: 'corajoso', andar: 14, runas: ['vento', 'vento', null],
    historia: 'Dá aula na ladeira e conhece cada gato e cada pardal pelo nome. Dizem que aprendeu a assobiar com uma raposa que ninguém mais vê.',
    feitico: { id: 'proprio-tico', nome: 'Revoada', descricao: 'Pássaros atacam todos os inimigos e os deixam lentos.', elemento: 'vento', alvo: 'inimigos', dano: 1.25, lento: true },
  },
  icaro: {
    nome: 'Ícaro Lampião', cargo: 'Professor', titulo: 'Acendedor de lampiões', materia: 'elementos', traco: 'estudioso', andar: 17, runas: ['sombra', 'sombra', null],
    historia: 'Dava aula à luz dos lampiões que ele mesmo acendia, até a noite em que a própria sombra fugiu ladeira acima. Está atrás dela desde então.',
    feitico: { id: 'proprio-icaro', nome: 'Noite Acesa', descricao: 'Clarão que fere todos e ignora a Defesa.', elemento: 'sombra', alvo: 'inimigos', dano: 1.15, ignoraDefesa: true, corrupcao: 1 },
  },
  selma: {
    nome: 'Selma Espelho', cargo: 'Professora', titulo: 'Rainha do bloco fantasma', materia: 'ilusao', traco: 'ganancioso', andar: 20, runas: ['vento', 'sombra', null],
    historia: 'Seu bloco saiu numa terça de Carnaval e nunca terminou o desfile. Voltou sabendo trocar de lugar com o próprio reflexo, e é isso que ensina.',
    feitico: { id: 'proprio-selma', nome: 'Mil Reflexos', descricao: 'Fere todos os inimigos e os deixa vulneráveis.', elemento: 'neutro', alvo: 'inimigos', dano: 1.2, vulneravel: true },
  },
}
export const HEROI_IDS = Object.keys(HEROIS) as HeroiId[]

export interface Inicio {
  id: HeroiId
  /** O que ele faz de melhor, para quem ainda não conhece o jogo. */
  forte: string
  runas: EspacosDeRuna
  /** Um aluno da matéria dele e um que completa o time. */
  alunos: readonly { materia: Materia; runas: EspacosDeRuna }[]
  /** Os outros professores, na ordem em que aparecem nas Ruínas. */
  chegam: readonly HeroiId[]
}

/**
 * Com quem dá para começar o jogo. Para oferecer mais um professor, basta somar aqui; a matéria dele precisa já nascer aberta.
 * Runas, alunos e ordem de chegada foram escolhidos com scripts/balancear.ts, para as escolhas terem ritmo parecido.
 */
export const INICIOS: readonly Inicio[] = [
  {
    id: 'quiteria', forte: 'Cura e protege o grupo todo. O time aguenta lutas longas.', runas: ['agua', 'vida', null], chegam: ['zuri', 'tico', 'icaro', 'selma'],
    alunos: [{ materia: 'alquimia', runas: ['vida', 'vida', null] }, { materia: 'elementos', runas: ['fogo', 'fogo', null] }],
  },
  {
    id: 'zuri', forte: 'Fica na frente, segura os golpes e cobre todos com escudos.', runas: ['agua', 'agua', null], chegam: ['quiteria', 'tico', 'icaro', 'selma'],
    alunos: [{ materia: 'runas', runas: ['agua', 'vento', null] }, { materia: 'elementos', runas: ['fogo', 'fogo', null] }],
  },
  {
    id: 'icaro', forte: 'Fere todos os inimigos de uma vez. O time bate forte, mas é mais frágil.', runas: ['fogo', 'vento', null], chegam: ['quiteria', 'tico', 'zuri', 'selma'],
    alunos: [{ materia: 'elementos', runas: ['fogo', 'vida', null] }, { materia: 'alquimia', runas: ['agua', 'vida', null] }],
  },
]
export const inicioDe = (id: HeroiId) => INICIOS.find((i) => i.id === id) ?? INICIOS[0]!

/** Andares que, vencidos, trazem os outros professores. */
const ANDARES_DE_CHEGADA = [4, 10, 16, 22]

/** Quem ainda se encontra nas Ruínas, e onde. Partidas de antes da escolha do professor mantêm a ordem que tinham. */
export const chegadas = (inicial?: HeroiId): { id: HeroiId; andar: number }[] => inicial
  ? inicioDe(inicial).chegam.map((id, i) => ({ id, andar: ANDARES_DE_CHEGADA[i]! }))
  : HEROI_IDS.map((id) => ({ id, andar: HEROIS[id].andar }))

export function criarHeroi(id: HeroiId, nivel: number): Aluno {
  const h = HEROIS[id]
  const t = 1.04
  return {
    id: `heroi-${id}`, heroi: id, nome: h.nome, materia: h.materia, traco: h.traco, nivel, xp: 0, mestre: false, equipamentos: {}, runas: [...h.runas],
    talento: { vida: t, poder: t, defesa: t, velocidade: t, critico: t, controle: t },
  }
}
