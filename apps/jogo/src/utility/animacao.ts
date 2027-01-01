import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const sistema = matchMedia('(prefers-reduced-motion: reduce)')

interface Animacao {
  /** O que o jogador escolheu; nulo enquanto vale a preferência do sistema. */
  escolha: boolean | null
  sistema: boolean
  escolher: (menos: boolean) => void
}

/** Preferência do aparelho, como o som: não faz parte do progresso. */
export const useAnimacao = create<Animacao>()(persist((set) => ({ escolha: null, sistema: sistema.matches, escolher: (escolha) => set({ escolha }) }), {
  name: 'academia-boitata-animacao', partialize: ({ escolha }) => ({ escolha }),
}))
sistema.addEventListener('change', () => useAnimacao.setState({ sistema: sistema.matches }))

const menos = (a: Animacao) => a.escolha ?? a.sistema
/** Lida na hora de usar, para a troca valer sem recarregar. */
export const menosAnimacao = () => menos(useAnimacao.getState())
export const useMenosAnimacao = () => useAnimacao(menos)
