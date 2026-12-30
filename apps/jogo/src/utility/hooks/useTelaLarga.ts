import { useSyncExternalStore } from 'react'

const tela = matchMedia('(min-width: 1024px)')
const ouvir = (fn: () => void) => { tela.addEventListener('change', fn); return () => tela.removeEventListener('change', fn) }

/** Verdadeiro quando cabem duas colunas; é o mesmo ponto do `lg` do Tailwind. */
export const useTelaLarga = () => useSyncExternalStore(ouvir, () => tela.matches)
