import { HEROIS } from './herois.ts'
import type { Sorte } from './sorte.ts'
import type { Aluno, Atributo, Atributos, EspacosDeRuna, Materia, Traco } from './tipos.ts'

export const NIVEL_MAXIMO = 40
export const NIVEL_DA_PROVA = 20
export const MATERIAS: readonly Materia[] = ['runas', 'elementos', 'alquimia', 'invocacao', 'ilusao']
/** Andar que precisa ser vencido para matricular em cada matéria nova. */
export const ANDAR_DA_MATERIA: Partial<Record<Materia, number>> = { invocacao: 5, ilusao: 8 }
export const ATRIBUTOS: readonly Atributo[] = ['vida', 'poder', 'defesa', 'velocidade', 'critico', 'controle']

export const NOME_MATERIA: Record<Materia, string> = { runas: 'Runas', elementos: 'Elementos', alquimia: 'Alquimia', invocacao: 'Invocação', ilusao: 'Ilusão' }
export const NOME_ATRIBUTO: Record<Atributo, string> = {
  vida: 'Vida', poder: 'Poder mágico', defesa: 'Defesa', velocidade: 'Velocidade', critico: 'Crítico', controle: 'Controle',
}

const BASE: Record<Materia, Atributos> = {
  runas: { vida: 130, poder: 13, defesa: 14, velocidade: 85, critico: 5, controle: 18 },
  elementos: { vida: 80, poder: 22, defesa: 6, velocidade: 100, critico: 14, controle: 12 },
  alquimia: { vida: 100, poder: 17, defesa: 8, velocidade: 95, critico: 4, controle: 24 },
  invocacao: { vida: 90, poder: 19, defesa: 6, velocidade: 92, critico: 8, controle: 20 },
  ilusao: { vida: 84, poder: 18, defesa: 7, velocidade: 116, critico: 15, controle: 15 },
}
const POR_NIVEL: Record<Materia, Atributos> = {
  runas: { vida: 16, poder: 1.7, defesa: 1.7, velocidade: 0.6, critico: 0.1, controle: 1 },
  elementos: { vida: 9, poder: 3, defesa: 0.7, velocidade: 1, critico: 0.5, controle: 0.7 },
  alquimia: { vida: 12, poder: 2.2, defesa: 0.9, velocidade: 0.8, critico: 0.1, controle: 1.4 },
  invocacao: { vida: 10, poder: 2.6, defesa: 0.7, velocidade: 0.8, critico: 0.2, controle: 1.3 },
  ilusao: { vida: 9.5, poder: 2.4, defesa: 0.8, velocidade: 1.3, critico: 0.6, controle: 0.9 },
}

export const TRACOS: Record<Traco, { nome: string; dela: string; descricao: string }> = {
  corajoso: { nome: 'Corajoso', dela: 'Corajosa', descricao: '+20% de dano com menos de metade da vida.' },
  ganancioso: { nome: 'Ganancioso', dela: 'Gananciosa', descricao: '+15% de ouro para o grupo.' },
  cauteloso: { nome: 'Cauteloso', dela: 'Cautelosa', descricao: '+15% de Defesa.' },
  estudioso: { nome: 'Estudioso', dela: 'Estudiosa', descricao: '+15% de experiência própria.' },
  sereno: { nome: 'Sereno', dela: 'Serena', descricao: '+20% de Controle.' },
}

/** Quanto cada matéria rende em cada papel: todos usam qualquer runa, mas cada um brilha no seu. */
export const AFINIDADE: Record<Materia, { dano: number; cura: number; escudo: number }> = {
  runas: { dano: 0.6, cura: 0.7, escudo: 1.7 },
  elementos: { dano: 1.3, cura: 0.6, escudo: 0.6 },
  alquimia: { dano: 0.6, cura: 1.6, escudo: 0.9 },
  invocacao: { dano: 0.8, cura: 0.8, escudo: 0.8 },
  ilusao: { dano: 0.95, cura: 0.6, escudo: 0.6 },
}

export const AURAS: Record<Materia, { nome: string; descricao: string }> = {
  runas: { nome: 'Aura de Runas', descricao: 'Todos começam a luta com escudo de 12% da vida.' },
  elementos: { nome: 'Aura de Elementos', descricao: 'Ataques do grupo têm 25% de chance de queimar.' },
  alquimia: { nome: 'Aura de Alquimia', descricao: 'O grupo recupera mais 8% da vida entre os andares.' },
  invocacao: { nome: 'Aura de Invocação', descricao: 'Um espírito antigo luta ao lado do grupo.' },
  ilusao: { nome: 'Aura de Ilusão', descricao: 'Os inimigos erram mais 10% dos golpes, e o grupo acha 20% mais itens e runas.' },
}

const NOMES = [
  'Dandara', 'Caetana', 'Jurema', 'Raoni', 'Tainá', 'Zeferino', 'Moema', 'Bento', 'Iracema', 'Valdir',
  'Janaína', 'Tomé', 'Anahí', 'Cosme', 'Luzia', 'Ubirajara', 'Damiana', 'Quirino', 'Marisol', 'Amaro',
]

/** O progresso salvo só guarda o nome, e é por ele que a tela acerta a concordância. */
const ALUNAS = new Set(['Dandara', 'Caetana', 'Jurema', 'Tainá', 'Moema', 'Iracema', 'Janaína', 'Anahí', 'Luzia', 'Damiana', 'Marisol'])
export const cargoDe = (a: Aluno) => (a.heroi ? HEROIS[a.heroi].cargo : ALUNAS.has(a.nome) ? 'Aluna' : 'Aluno')
export const ehEla = (a: Aluno) => cargoDe(a) === 'Aluna' || cargoDe(a) === 'Professora'
export const nomeDoTraco = (a: Aluno) => TRACOS[a.traco][ehEla(a) ? 'dela' : 'nome']

export function criarAluno(id: string, materia: Materia, nivel: number, sorte: Sorte, usados: string[] = [], runas: EspacosDeRuna = [null, null, null]): Aluno {
  const livres = NOMES.filter((n) => !usados.includes(n))
  const t = () => sorte.entre(0.95, 1.05)
  return {
    id, materia, nivel, runas,
    nome: sorte.escolher(livres.length ? livres : NOMES),
    traco: sorte.escolher(Object.keys(TRACOS) as Traco[]),
    xp: 0,
    talento: { vida: t(), poder: t(), defesa: t(), velocidade: t(), critico: t(), controle: t() },
    equipamentos: {},
    mestre: false,
  }
}

export const xpParaSubir = (nivel: number) => Math.round(50 * nivel ** 1.6)

export function ganharXp(aluno: Aluno, xp: number): Aluno {
  let nivel = aluno.nivel
  let total = aluno.xp + Math.round(xp * (aluno.traco === 'estudioso' ? 1.15 : 1))
  while (nivel < NIVEL_MAXIMO && total >= xpParaSubir(nivel)) {
    total -= xpParaSubir(nivel)
    nivel++
  }
  return { ...aluno, nivel, xp: nivel >= NIVEL_MAXIMO ? 0 : total }
}

/** Quem está na reserva aprende com o grupo, mas lutar ensina mais. */
export const PARTE_DA_RESERVA = 0.5
/** Experiência de uma luta ou soneca: inteira para quem lutou, uma parte para o resto da academia. */
export const repartirXp = (alunos: Aluno[], lutaram: Set<string>, xp: number) => alunos.map((a) => ganharXp(a, lutaram.has(a.id) ? xp : xp * PARTE_DA_RESERVA))

export function atributosDe(aluno: Aluno): Atributos {
  const r = {} as Atributos
  for (const a of ATRIBUTOS) {
    let v = (BASE[aluno.materia][a] + POR_NIVEL[aluno.materia][a] * (aluno.nivel - 1)) * aluno.talento[a]
    for (const item of Object.values(aluno.equipamentos)) v += item?.bonus[a] ?? 0
    if (a === 'defesa' && aluno.traco === 'cauteloso') v *= 1.15
    if (a === 'controle' && aluno.traco === 'sereno') v *= 1.2
    if (aluno.mestre && a !== 'velocidade' && a !== 'critico') v *= 1.1
    r[a] = Math.round(v * 10) / 10
  }
  return r
}

export const pontuar = (a: Partial<Atributos>) =>
  (a.vida ?? 0) * 0.5 + (a.poder ?? 0) * 8 + (a.defesa ?? 0) * 6 + (a.velocidade ?? 0) + (a.critico ?? 0) * 4 + (a.controle ?? 0) * 2

export const poderDeCombate = (aluno: Aluno) => Math.round(pontuar(atributosDe(aluno)))

/** Ordem de liderança da aura: maior Poder de Combate entre os Mestres. */
export const mestresPorPoder = (grupo: Aluno[]) =>
  grupo.filter((a) => a.mestre).sort((a, b) => poderDeCombate(b) - poderDeCombate(a))

