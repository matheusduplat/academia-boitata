import * as c from '@boitata/combate'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { chaveDoJogo, jogadorAtual } from '../../jogador'

export type Aba = 'batalha' | 'alunos' | 'mochila' | 'grimorio' | 'escola'
export type AbaDaEscola = 'matricula' | 'obras' | 'loja'
export type AbaDaFicha = 'feitico' | 'atributos' | 'itens'

interface Loja {
  aba: Aba
  abaDaEscola: AbaDaEscola
  /** Continua a mesma ao trocar de aluno, para comparar um com o outro. */
  abaDaFicha: AbaDaFicha
  /** Mostra as dicas conforme a situação. */
  guia: boolean
  /** Aluno com a ficha aberta. */
  alunoAberto: string | null
  /** Vida de cada aluno na luta em cena, de 0 a 1. */
  vidas: Record<string, number>
  jogo: c.EstadoJogo
  /** Porta escolhida no mapa; o grupo vai para lá quando a luta acabar. */
  andarEscolhido: number | null
  /** Aluno que fará a Prova de Mestre assim que a luta acabar. */
  provaPendente: string | null
  ganhoSoneca: c.GanhoSoneca | null
  aplicar: (fn: (e: c.EstadoJogo) => c.EstadoJogo) => void
  definir: (p: Partial<Pick<Loja, 'aba' | 'abaDaEscola' | 'abaDaFicha' | 'guia' | 'alunoAberto' | 'vidas' | 'andarEscolhido' | 'provaPendente' | 'ganhoSoneca'>>) => void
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
      abaDaEscola: 'matricula',
      abaDaFicha: 'feitico',
      guia: true,
      alunoAberto: null,
      vidas: {},
      andarEscolhido: null,
      provaPendente: null,
      ganhoSoneca: null,
      aplicar: (fn) => set((s) => ({ jogo: fn(s.jogo) })),
      definir: (p) => set(p),
      marcarPresenca: () => set((s) => ({ jogo: { ...s.jogo, ultimaVez: Date.now() } })),
      voltar: () =>
        set((s) => {
          const { estado, ganho } = c.receberSoneca(s.jogo, Date.now())
          return { jogo: estado, ganhoSoneca: ganho && s.ganhoSoneca ? c.juntarSonecas(s.ganhoSoneca, ganho) : ganho ?? s.ganhoSoneca }
        }),
      recomecar: () => set({ guia: true, aba: 'batalha', abaDaEscola: 'matricula', abaDaFicha: 'feitico', alunoAberto: null, jogo: novo(), andarEscolhido: null, provaPendente: null, ganhoSoneca: null }),
    }),
    {
      // Este arquivo só carrega depois da tela do nome.
      name: chaveDoJogo(jogadorAtual() ?? ''),
      version: 7,
      // Completa o que versões antigas não guardavam; a luta em andamento recomeça.
      migrate: (salvo) => {
        const s = salvo as Pick<Loja, 'jogo'>
        const { alunos, grupo, ouro, runas, itens, descobertos, maiorAndar, semente, ultimaVez, metas, construcoes, runasCompradas } = s.jogo
        const base = c.novoJogo(semente, ultimaVez)
        const jogo = { ...base, alunos, grupo, ouro, runas, itens, descobertos, maiorAndar, metas: metas ?? [], construcoes: construcoes ?? base.construcoes, runasCompradas: runasCompradas ?? 0 }
        return { jogo: { ...jogo, parada: maiorAndar >= 10 ? c.andarLiberado(jogo) : Math.min(s.jogo.parada ?? 1, c.andarLiberado(jogo)) }, andarEscolhido: null, guia: true } as Loja
      },
      partialize: ({ jogo, andarEscolhido, guia }) => ({ jogo, andarEscolhido, guia }),
    },
  ),
)
