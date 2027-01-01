import type { EspecieInimigo } from '@boitata/combate'
import { desenharBoitata } from '../chefe/boitata'
import { desenharIpupiara } from '../chefe/ipupiara'
import { desenharMula } from '../chefe/mula'
import type { Figura } from '../tracos'
import { desenharEco } from './ecos'
import { desenharCapitao, desenharGaivota, desenharPolvora, desenharSentinela, desenharSiri } from './forte'
import { desenharBonde, desenharCao, desenharGato, desenharLampiao, desenharPedra } from './ladeiras'
import { desenharCaixote, desenharMorcego, desenharRato, desenharVela, desenharZelador } from './poroes'

/** Cada Ruína nova soma aqui o seu arquivo de monstros. Todos olham para a esquerda. */
const MONSTROS: Record<EspecieInimigo, () => Figura> = {
  rato: desenharRato, morcego: desenharMorcego, vela: desenharVela, caixote: desenharCaixote, zelador: desenharZelador, boitata: desenharBoitata,
  gato: desenharGato, lampiao: desenharLampiao, cao: desenharCao, pedra: desenharPedra, bonde: desenharBonde, mula: desenharMula,
  siri: desenharSiri, gaivota: desenharGaivota, polvora: desenharPolvora, sentinela: desenharSentinela, capitao: desenharCapitao, ipupiara: desenharIpupiara,
  'eco-runas': () => desenharEco('runas'),
  'eco-elementos': () => desenharEco('elementos'),
  'eco-alquimia': () => desenharEco('alquimia'),
  'eco-invocacao': () => desenharEco('invocacao'),
  'eco-ilusao': () => desenharEco('ilusao'),
}

export const desenharInimigo = (especie: EspecieInimigo): Figura => MONSTROS[especie]()
