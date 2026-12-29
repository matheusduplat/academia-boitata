import type { EspacosDeRuna, Feitico, Runa } from './tipos.ts'

export const RUNAS: readonly Runa[] = ['fogo', 'agua', 'vento', 'vida', 'sombra']

export const NOME_RUNA: Record<Runa, string> = {
  fogo: 'Fogo', agua: 'Água', vento: 'Vento', vida: 'Vida', sombra: 'Sombra',
}

const chave = (runas: readonly Runa[]) => [...runas].sort((a, b) => RUNAS.indexOf(a) - RUNAS.indexOf(b)).join('+')

const f = (runas: Runa[], feitico: Omit<Feitico, 'id'>): Feitico => ({ id: chave(runas), ...feitico })

/** Toda combinação de duas runas tem feitiço próprio; algumas de três também. */
export const FEITICOS: readonly Feitico[] = [
  f(['fogo'], { nome: 'Faísca', descricao: 'Dano leve em um inimigo.', elemento: 'fogo', alvo: 'inimigo', dano: 1.25 }),
  f(['agua'], { nome: 'Bolha', descricao: 'Escudo leve em um aliado.', elemento: 'agua', alvo: 'aliado', escudo: 1.1 }),
  f(['vento'], { nome: 'Sopro', descricao: 'Dano leve que deixa o alvo lento.', elemento: 'vento', alvo: 'inimigo', dano: 1.05, lento: true }),
  f(['vida'], { nome: 'Alento', descricao: 'Cura leve em um aliado.', elemento: 'vida', alvo: 'aliado', cura: 1.2 }),
  f(['sombra'], { nome: 'Calafrio', descricao: 'Bom dano, com um pouco de corrupção.', elemento: 'sombra', alvo: 'inimigo', dano: 1.4, corrupcao: 0.5 }),

  f(['fogo', 'fogo'], { nome: 'Bola de Fogo', descricao: 'Dano alto em um inimigo.', elemento: 'fogo', alvo: 'inimigo', dano: 2 }),
  f(['agua', 'agua'], { nome: 'Muralha de Maré', descricao: 'Escudo para o grupo todo.', elemento: 'agua', alvo: 'aliados', escudo: 1.1 }),
  f(['vento', 'vento'], { nome: 'Rajada Cortante', descricao: 'Dano que ignora a defesa.', elemento: 'vento', alvo: 'inimigo', dano: 1.6, ignoraDefesa: true }),
  f(['vida', 'vida'], { nome: 'Toque Restaurador', descricao: 'Cura forte no aliado mais ferido.', elemento: 'vida', alvo: 'aliado', cura: 2.4 }),
  f(['sombra', 'sombra'], { nome: 'Sussurro do Porão', descricao: 'Dano muito alto, com corrupção.', elemento: 'sombra', alvo: 'inimigo', dano: 2.4, corrupcao: 1.5 }),

  f(['fogo', 'agua'], { nome: 'Vapor Escaldante', descricao: 'Atinge todos e os deixa vulneráveis.', elemento: 'agua', alvo: 'inimigos', dano: 0.65, vulneravel: true }),
  f(['fogo', 'vento'], { nome: 'Tempestade de Brasas', descricao: 'Atinge todos e os deixa queimando.', elemento: 'fogo', alvo: 'inimigos', dano: 0.8, queima: 0.15 }),
  f(['fogo', 'vida'], { nome: 'Brasa Acolhedora', descricao: 'Dano em um inimigo; metade volta como cura.', elemento: 'fogo', alvo: 'inimigo', dano: 1.4, dreno: 0.5 }),
  f(['fogo', 'sombra'], { nome: 'Chama Negra', descricao: 'Dano alto e queimadura, com corrupção.', elemento: 'fogo', alvo: 'inimigo', dano: 1.7, queima: 0.3, corrupcao: 1 }),
  f(['agua', 'vento'], { nome: 'Temporal', descricao: 'Atinge todos e os deixa lentos.', elemento: 'agua', alvo: 'inimigos', dano: 0.8, lento: true }),
  f(['agua', 'vida'], { nome: 'Chuva de Cura', descricao: 'Cura o grupo todo.', elemento: 'vida', alvo: 'aliados', cura: 1.15 }),
  f(['agua', 'sombra'], { nome: 'Névoa Pesada', descricao: 'Atinge todos, que ficam lentos e vulneráveis.', elemento: 'sombra', alvo: 'inimigos', dano: 0.5, lento: true, vulneravel: true, corrupcao: 1 }),
  f(['vento', 'vida'], { nome: 'Brisa Protetora', descricao: 'Cura e protege o aliado mais ferido.', elemento: 'vento', alvo: 'aliado', cura: 1.1, escudo: 1.1 }),
  f(['vento', 'sombra'], { nome: 'Lâmina Noturna', descricao: 'Dano alto que ignora a defesa, com corrupção.', elemento: 'sombra', alvo: 'inimigo', dano: 1.9, ignoraDefesa: true, corrupcao: 1 }),
  f(['vida', 'sombra'], { nome: 'Dreno', descricao: 'Dano em um inimigo; boa parte volta como cura.', elemento: 'sombra', alvo: 'inimigo', dano: 1.6, dreno: 0.7, corrupcao: 0.5 }),

  f(['fogo', 'fogo', 'sombra'], { nome: 'Fogo-Fátuo Devorador', descricao: 'Dano enorme, com muita corrupção.', elemento: 'fogo', alvo: 'inimigo', dano: 3.4, corrupcao: 3 }),
  f(['agua', 'agua', 'vida'], { nome: 'Maré da Vida', descricao: 'Cura e protege o grupo todo.', elemento: 'agua', alvo: 'aliados', cura: 0.85, escudo: 0.55 }),
  f(['agua', 'agua', 'vento'], { nome: 'Tromba-d’Água', descricao: 'Dano muito alto em um inimigo, que fica lento.', elemento: 'agua', alvo: 'inimigo', dano: 1.8, lento: true }),
  f(['fogo', 'vento', 'vento'], { nome: 'Ciclone Ardente', descricao: 'Atinge todos com força e os deixa queimando.', elemento: 'fogo', alvo: 'inimigos', dano: 1.1, queima: 0.2 }),
]

const PELA_CHAVE = new Map(FEITICOS.map((x) => [x.id, x]))

/**
 * Descobre o feitiço das runas encaixadas. Sem receita de três, as duas primeiras runas
 * definem o feitiço e a terceira o reforça em 20%.
 */
export function feiticoDasRunas(espacos: EspacosDeRuna): { feitico: Feitico; reforco: number } | null {
  const runas = espacos.filter((r): r is Runa => r !== null)
  if (runas.length === 0) return null
  const exato = PELA_CHAVE.get(chave(runas))
  if (exato) return { feitico: exato, reforco: 1 }
  return { feitico: PELA_CHAVE.get(chave(runas.slice(0, 2)))!, reforco: 1.2 }
}
