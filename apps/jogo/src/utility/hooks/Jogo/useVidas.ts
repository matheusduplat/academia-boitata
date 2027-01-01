import { create } from 'zustand'

/** Vida de cada aluno na luta em cena, de 0 a 1. Fica fora do progresso porque muda a cada golpe. */
export const useVidas = create<{ vidas: Record<string, number> }>()(() => ({ vidas: {} }))
