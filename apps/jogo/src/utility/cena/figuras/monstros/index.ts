import type { EspecieInimigo } from '@boitata/combate'
import type { Figura } from '../tracos'
import { desenharEco } from './ecos'
import { MONSTROS_DO_FORTE } from './forte'
import { MONSTROS_DAS_LADEIRAS } from './ladeiras'
import { MONSTROS_DOS_POROES } from './poroes'

/** Cada Ruína nova soma aqui o seu arquivo de monstros. Todos olham para a esquerda. */
const MONSTROS: Record<EspecieInimigo, () => Figura> = {
  ...MONSTROS_DOS_POROES,
  ...MONSTROS_DAS_LADEIRAS,
  ...MONSTROS_DO_FORTE,
  'eco-runas': () => desenharEco('runas'),
  'eco-elementos': () => desenharEco('elementos'),
  'eco-alquimia': () => desenharEco('alquimia'),
  'eco-invocacao': () => desenharEco('invocacao'),
  'eco-ilusao': () => desenharEco('ilusao'),
}

export const desenharInimigo = (especie: EspecieInimigo): Figura => MONSTROS[especie]()
