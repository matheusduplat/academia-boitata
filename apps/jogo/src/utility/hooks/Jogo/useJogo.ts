import * as c from '@boitata/combate'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { avisar } from '../../avisos'
import { marcarApagada, marcarTroca } from '../../conta'
import { chaveDaAba } from '../../jogador'
import { armazem, liberarGravacao, preservar, type Salvo } from '../../salvamento'
import { useVidas } from './useVidas'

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
  jogo: c.EstadoJogo
  /** Ainda não há partida: a pessoa vai escolher o professor. `jogo` não vale, nada roda e nada é salvo. */
  escolhendo: boolean
  /** Porta escolhida no mapa; o grupo vai para lá quando a luta acabar. */
  andarEscolhido: number | null
  /** Aluno que fará a Prova de Mestre assim que a luta acabar. */
  provaPendente: string | null
  ganhoSoneca: c.GanhoSoneca | null
  aplicar: (fn: (e: c.EstadoJogo) => c.EstadoJogo) => void
  definir: (p: Partial<Pick<Loja, 'aba' | 'abaDaEscola' | 'abaDaFicha' | 'guia' | 'alunoAberto' | 'andarEscolhido' | 'provaPendente' | 'ganhoSoneca'>>) => void
  voltar: () => void
  /** Joga sem animação pelo tempo dado e diz o que aconteceu. */
  avancar: (segundos: number, passou: number) => c.Avanco
  /** Começa a partida com o professor escolhido; a semente é a mesma que mostrou os alunos na escolha. */
  comecar: (professor: c.HeroiId, semente: number) => void
  /** Apaga a partida e volta à escolha do professor. */
  recomecar: () => void
}

export const VERSAO = 7
// Este arquivo só carrega depois de se saber quem joga.
const CHAVE = chaveDaAba()
const paraSalvar = ({ jogo, andarEscolhido, guia }: Loja): Salvo => ({ jogo, andarEscolhido, guia })
const DO_COMECO = { guia: true, aba: 'batalha', abaDaEscola: 'matricula', abaDaFicha: 'feitico', alunoAberto: null, andarEscolhido: null, provaPendente: null, ganhoSoneca: null } as const

export const novaSemente = () => crypto.getRandomValues(new Uint32Array(1))[0]!

export const useJogo = create<Loja>()(
  persist(
    (set, get) => ({
      ...DO_COMECO,
      jogo: c.novoJogo(0, 0),
      escolhendo: true,
      aplicar: (fn) => set((s) => ({ jogo: fn(s.jogo) })),
      definir: (p) => set(p),
      voltar: () =>
        set((s) => {
          const { estado, ganho } = c.receberSoneca(s.jogo, Date.now())
          // Só depois da soneca, para quem treinou com o jogo fechado receber o que ganhou antes de alguém trocar de lugar.
          return { jogo: c.acertarGrupo(estado), ganhoSoneca: ganho && s.ganhoSoneca ? c.juntarSonecas(s.ganhoSoneca, ganho) : ganho ?? s.ganhoSoneca }
        }),
      avancar: (segundos, passou) => {
        const { jogo, andarEscolhido, provaPendente } = get()
        const r = c.jogarEmSegundoPlano(jogo, segundos, passou, { andar: andarEscolhido, prova: provaPendente })
        set({ jogo: { ...r.estado, ultimaVez: Date.now() }, andarEscolhido: r.pedidos.andar, provaPendente: r.pedidos.prova })
        return r
      },
      comecar: (professor, semente) => {
        marcarTroca()
        set({ ...DO_COMECO, jogo: c.novoJogo(semente, Date.now(), professor), escolhendo: false })
      },
      recomecar: () => {
        liberarGravacao()
        marcarApagada()
        // Avisos da partida apagada cobririam o botão de começar.
        avisar.limpar()
        useVidas.setState({ vidas: {} })
        set({ ...DO_COMECO, escolhendo: true })
        // Sem nada guardado, recarregar no meio da escolha volta a ela.
        armazem.removeItem(CHAVE)
      },
    }),
    {
      name: CHAVE,
      version: VERSAO,
      storage: armazem,
      // Completa o que versões antigas não guardavam; a luta em andamento recomeça.
      migrate: (salvo) => {
        try {
          const s = salvo as Pick<Loja, 'jogo'>
          const { alunos, grupo, ouro, runas, itens, descobertos, maiorAndar, semente, ultimaVez, inicial, metas, construcoes, runasCompradas } = s.jogo
          const base = c.novoJogo(semente, ultimaVez)
          const jogo = { ...base, inicial, alunos, grupo, ouro, runas, itens, descobertos, maiorAndar, metas: metas ?? [], construcoes: construcoes ?? base.construcoes, runasCompradas: runasCompradas ?? 0 }
          return { jogo: { ...jogo, parada: maiorAndar >= 10 ? c.andarLiberado(jogo) : Math.min(s.jogo.parada ?? 1, c.andarLiberado(jogo)) }, andarEscolhido: null, guia: true }
        } catch {
          // Sem nada para juntar, começa uma partida nova.
          preservar(CHAVE)
          return null
        }
      },
      partialize: (s) => (s.escolhendo ? null : paraSalvar(s)),
      merge: (salvo, atual) => ({ ...atual, ...(salvo as Salvo | null), escolhendo: !(salvo as Salvo | null)?.jogo }),
    },
  ),
)

/** A partida de agora, no mesmo formato em que fica salva. */
export const textoDaPartida = () => JSON.stringify({ state: paraSalvar(useJogo.getState()), version: VERSAO })
