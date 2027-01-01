import { AFINIDADE, atributosDe, MATERIAS } from './alunos.ts'
import type { Aluno, Atributo, EspecieInimigo, Feitico, Materia, Runa } from './tipos.ts'

const num = (n: number) => Math.round(n).toLocaleString('pt-BR')
const pct = (n: number) => `${Math.round(n * 100)}%`

/** Em que papel o feitiço se encaixa, para saber qual matéria rende mais com ele. */
const papelDe = (f: Feitico) => (f.dano ? 'dano' : (f.cura ?? 0) >= (f.escudo ?? 0) ? 'cura' : 'escudo')
export const melhorMateriaPara = (f: Feitico): Materia => {
  const papel = papelDe(f)
  return MATERIAS.reduce((x, y) => (AFINIDADE[y][papel] > AFINIDADE[x][papel] ? y : x))
}

/** Explica o feitiço em frases curtas. Com um aluno, calcula os números dele; sem, usa a parte do Poder mágico. */
export function explicarFeitico(f: Feitico, aluno?: Aluno, reforco = 1): string[] {
  const poder = aluno && atributosDe(aluno).poder * reforco
  const valor = (mult: number, papel?: 'dano' | 'cura' | 'escudo') =>
    poder ? `cerca de ${num(poder * mult * (papel ? AFINIDADE[aluno.materia][papel] : 1))}` : `${pct(mult * reforco)} do Poder mágico`
  const quem = { inimigo: 'um inimigo', inimigos: 'todos os inimigos', aliado: 'no aliado mais ferido', aliados: 'em cada aliado' }[f.alvo]
  const alvo = f.alvo === 'inimigos' ? 'os alvos' : 'o alvo'
  return [
    f.dano && (poder ? `Causa ${valor(f.dano, 'dano')} de dano em ${quem}.` : `Dano de ${valor(f.dano)} em ${quem}.`),
    f.ignoraDefesa && 'Ignora a Defesa.',
    f.dreno && `${pct(f.dreno)} do dano volta como cura para quem lançou.`,
    f.cura && (poder ? `Recupera ${valor(f.cura, 'cura')} de vida ${quem}.` : `Cura de ${valor(f.cura)} ${quem}.`),
    f.escudo && `Cria um escudo de ${valor(f.escudo, 'escudo')} ${quem}.`,
    f.queima && `Queima ${alvo} por 3 turnos, com ${valor(f.queima)}${poder ? ' de dano' : ''} em cada um.`,
    f.lento && `Deixa ${alvo} 30% mais lento${f.alvo === 'inimigos' ? 's' : ''}.`,
    f.vulneravel && `Faz ${alvo} sofrer${f.alvo === 'inimigos' ? 'em' : ''} 25% mais dano.`,
    f.corrupcao && `Aumenta a corrupção em ${f.corrupcao.toLocaleString('pt-BR')} a cada uso.`,
  ].filter((x): x is string => !!x)
}

export const SOBRE_RUNA: Record<Runa, string> = {
  fogo: 'Dano forte e queimaduras. Perde metade da força contra quem resiste a Fogo, como o Boitatá.',
  agua: 'Escudos e feitiços que atingem ou protegem muitos de uma vez.',
  vento: 'Espalha o feitiço, deixa lento ou ignora a Defesa.',
  vida: 'Cura, sozinha ou junto com outro efeito.',
  sombra: 'O maior dano, em troca de mais corrupção.',
}

export const SOBRE_ATRIBUTO: Record<Atributo, string> = {
  vida: 'Quanto dano a pessoa aguenta antes de cair.',
  poder: 'Aumenta o dano, a cura e o escudo.',
  defesa: 'Diminui o dano que ela recebe.',
  velocidade: 'Quanto maior, mais vezes ela age.',
  critico: 'Chance de um ataque sair 60% mais forte.',
  controle: 'Segura a corrupção: só o que passa deste valor faz o feitiço falhar.',
}

export const SOBRE_MATERIA: Record<Materia, string> = {
  runas: 'Fica na frente, atrai a maior parte dos golpes e rende mais com escudos.',
  elementos: 'Rende mais com feitiços de dano, mas aguenta pouco.',
  alquimia: 'Rende mais com feitiços de cura e resiste bem à corrupção.',
  invocacao: 'Chama uma criatura que luta junto. A primeira runa decide o elemento dela. Se cair, ela volta depois de algumas ações.',
  ilusao: 'Enquanto está de pé, os inimigos erram 20% dos golpes, e o grupo acha 25% mais itens e runas.',
}

export const SOBRE_INIMIGO: Record<EspecieInimigo, string> = {
  rato: 'Fraco sozinho, perigoso em bando.',
  morcego: 'Pouca vida, mas age muito mais vezes que os outros.',
  vela: 'Bate forte e de longe, mas cai rápido.',
  caixote: 'Lento e duro: aguenta muito dano.',
  zelador: 'A cada 4 ações, atinge o grupo todo com o molho de chaves.',
  boitata: 'A cada 3 ações, queima o grupo todo. Fica mais forte com menos da metade da vida.',
  gato: 'Age mais vezes que qualquer outro e acerta muitos críticos.',
  lampiao: 'Queima de longe e cai rápido.',
  cao: 'Rápido e resistente. Vive nas sombras.',
  pedra: 'Lento e muito duro. Feitiços que ignoram a Defesa ajudam.',
  bonde: 'A cada 4 ações, a sineta atinge o grupo todo.',
  mula: 'A cada 3 ações, atropela o grupo todo. Com menos da metade da vida, dispara e fica mais rápida.',
  siri: 'A casca segura quase tudo. O fogo o cozinha por dentro.',
  gaivota: 'Mergulha sem parar e acerta muitos críticos.',
  polvora: 'Bate muito forte, mas a água o apaga.',
  sentinela: 'Uma armadura sem ninguém dentro. Feitiços de Vida mal a tocam.',
  capitao: 'A cada 4 ações, os canhões atingem o grupo todo.',
  ipupiara: 'A cada 3 ações, a maré atinge o grupo todo e o deixa lento.',
  'eco-runas': 'Bate forte. Vence quem aguentar mais.',
  'eco-elementos': 'Tem muita vida. Vence quem causar dano mais rápido.',
  'eco-invocacao': 'Aguenta muito. Vence quem tiver uma boa criatura.',
  'eco-ilusao': 'Rápido e forte. Vence quem desviar e bater mais.',
  'eco-alquimia': 'Desgasta aos poucos. Vence quem se curar melhor.',
}
