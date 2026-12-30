import { FORTE } from './forte'
import { LADEIRAS } from './ladeiras'
import type { Paisagem } from './paisagem'
import { POROES } from './poroes'

/** Na mesma ordem das Ruínas no pacote de combate. Ruína sem cenário próprio usa o primeiro. */
const PAISAGENS: readonly Paisagem[] = [POROES, LADEIRAS, FORTE]
export const paisagemDe = (ruina: number) => PAISAGENS[ruina] ?? POROES
