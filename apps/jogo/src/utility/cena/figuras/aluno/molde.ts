import type { Materia } from '@boitata/combate'
import { cabeloDeTras, enfeiteDeTras, frente, olhos, olhosFechados, rosto, tranca } from './cabeca'
import { visualDe } from './cores'
import { arma, bracoDaArma, capa, ombro, outroBraco, PEGADA, pernaDaFrente, pernaDeTras, tronco } from './corpo'
import type { NomeDaPeca, Pecas } from './montagem'
import { medir } from './pincel'
import { moldeDoProfessor } from '../professor/molde'

type Ponto = readonly [x: number, y: number]
/** Tudo o que a cena, a ficha e o retrato precisam saber de um personagem. */
export interface Molde {
  pecas: Pecas
  pes: Ponto
  escala: number
  /** De onde saem os feitiços. */
  ponta: Ponto
  /** Por onde segura a arma. */
  pegada: Ponto
  /** Em volta de que ponto cada peça gira. */
  eixos: Record<Exclude<NomeDaPeca, 'arma' | 'cabelo' | 'cabeca' | 'olhos' | 'olhosFechados' | 'frente'>, Ponto>
  /** O outro braço vai na frente do corpo, e a arma, atrás. */
  comEscudo: boolean
  /** Ponto mais alto da cabeça, com chapéu e coroa. */
  alto: number
  /** Altura do corpo até onde começa a barra de vida. */
  topo: number
  /** Quanto pernas e braço livre abrem ao andar; saia comprida segura o passo. */
  passada: number
  /** Quanto a capa balança. */
  vento: number
  semSombra?: boolean
  /** O que leva nas costas também aparece no retrato. */
  costasNoRetrato?: boolean
}
export interface Quem { id: string; nome: string; materia: Materia; mestre?: boolean }

const PONTA: Record<Materia, Ponto> = { runas: [46, 50], elementos: [45.3, 13.5], alquimia: [47.5, 24], invocacao: [51, 18], ilusao: [50.3, 27.2] }

export function moldeDe(quem: Quem): Molde {
  const v = visualDe(quem)
  if (v.heroi) return moldeDoProfessor(v.heroi, v)
  const comEscudo = v.materia === 'runas'
  const alto = medir([...enfeiteDeTras(v), ...frente(v)]).y
  return {
    pecas: {
      capa: capa(v), cabelo: [...enfeiteDeTras(v), ...cabeloDeTras(v)], tranca: tranca(v), outroBraco: outroBraco(v), pernaDeTras: pernaDeTras(v), pernaDaFrente: pernaDaFrente(v), tronco: tronco(v),
      cabeca: rosto(v), olhos: olhos(v), olhosFechados: olhosFechados(), frente: frente(v), ombro: ombro(v), arma: arma(v), braco: bracoDaArma(v),
    },
    pes: [29, 70], escala: 2, passada: 1, vento: 1, ponta: PONTA[v.materia], pegada: PEGADA[v.materia], comEscudo, alto, topo: Math.min(66, 66 - alto),
    eixos: { capa: [26, 41], tranca: [18, 32], outroBraco: [comEscudo ? 33 : 23, 43], pernaDeTras: [26, 57], pernaDaFrente: [32, 57], tronco: [29, 52], ombro: [24, 43], braco: [comEscudo ? 24 : 32.5, 42.5], voo: [0, 0] },
  }
}
