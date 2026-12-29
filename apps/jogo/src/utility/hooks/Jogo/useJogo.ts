import * as c from '@boitata/combate'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Aba = 'batalha' | 'alunos' | 'mochila' | 'grimorio' | 'escola'

interface Loja {
  aba: Aba
  /** Mostra as dicas conforme a situação. */
  guia: boolean
  /** Aluno com a ficha aberta. */
  alunoAberto: string | null
  /** Vida de cada aluno na luta em cena, de 0 a 1. */
  vidas: Record<string, number>
  jogo: c.EstadoJogo
  velocidade: 1 | 2
  /** Andar escolhido para começar; null continua de onde o grupo parou. */
  andarEscolhido: number | null
  /** Pedido de recuo feito no meio da luta. */
  recuarDepois: boolean
  ganhoOffline: c.GanhoOffline | null
  aplicar: (fn: (e: c.EstadoJogo) => c.EstadoJogo) => void
  definir: (p: Partial<Pick<Loja, 'aba' | 'guia' | 'alunoAberto' | 'vidas' | 'velocidade' | 'andarEscolhido' | 'recuarDepois' | 'ganhoOffline'>>) => void
  marcarPresenca: () => void
  voltar: () => void
  recomecar: () => void
}

const novo = () => c.novoJogo(crypto.getRandomValues(new Uint32Array(1))[0]!, Date.now())

export const useJogo = create<Loja>()(
  persist(
    (set) => ({
      jogo: novo(),
      aba: 'batalha',
      guia: true,
      alunoAberto: null,
      vidas: {},
      velocidade: 1,
      andarEscolhido: null,
      recuarDepois: false,
      ganhoOffline: null,
      aplicar: (fn) => set((s) => ({ jogo: fn(s.jogo) })),
      definir: (p) => set(p),
      marcarPresenca: () => set((s) => ({ jogo: { ...s.jogo, ultimaVez: Date.now() } })),
      voltar: () =>
        set((s) => {
          const { estado, ganho } = c.receberOffline(s.jogo, Date.now())
          return { jogo: estado, ganhoOffline: ganho ?? s.ganhoOffline }
        }),
      recomecar: () => set({ guia: true, aba: 'batalha', alunoAberto: null, jogo: novo(), andarEscolhido: null, recuarDepois: false, ganhoOffline: null }),
    }),
    {
      name: 'academia-boitata',
      version: 4,
      // A versão 1 não guardava onde o grupo parou, a 2 não tinha metas e a 3 não tinha construções.
      migrate: (salvo) => {
        const s = salvo as Pick<Loja, 'jogo' | 'velocidade'>
        return { jogo: { ...s.jogo, parada: s.jogo.parada ?? c.andarLiberado(s.jogo), metas: s.jogo.metas ?? [], construcoes: s.jogo.construcoes ?? c.ESCOLA_VAZIA, runasCompradas: s.jogo.runasCompradas ?? 0, expedicao: s.jogo.expedicao && { ...s.jogo.expedicao, construcoes: s.jogo.expedicao.construcoes ?? c.ESCOLA_VAZIA } }, velocidade: s.velocidade, andarEscolhido: null, guia: true } as Loja
      },
      partialize: ({ jogo, velocidade, andarEscolhido, guia }) => ({ jogo, velocidade, andarEscolhido, guia }),
    },
  ),
)
