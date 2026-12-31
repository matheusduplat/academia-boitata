/** O jogo aberto, mas fora da vista: as lutas acontecem de verdade, só que sem animação. */
import { batalhaDaExpedicao, concluirBatalha, iniciarExpedicao, seguir } from './expedicao.ts'
import type { EstadoJogo } from './estado.ts'
import { batalhaDaProva, concluirProva, iniciarProva } from './prova.ts'
import { ENTRE_LUTAS, PAUSA_DA_DERROTA } from './soneca.ts'

/** O máximo de uma vez só, para quando o aparelho dorme por dias com o jogo aberto. */
export const AUSENCIA_MAXIMA = 8 * 3600

export interface Pedidos { andar: number | null; prova: string | null }
export interface Avanco {
  estado: EstadoJogo
  /** Quanto da luta que ficou em andamento já passou, em segundos; negativo enquanto o grupo ainda caminha. */
  passou: number
  /** O que o jogador tinha pedido para depois da luta e ainda não aconteceu. */
  pedidos: Pedidos
  lutas: number
  vitorias: number
  ouro: number
  xp: number
}

/** Joga pelo tempo dado com as mesmas regras e os mesmos ganhos da tela. `passou` é o ponto da luta atual ao começar. */
export function jogarEmSegundoPlano(e: EstadoJogo, segundos: number, passou = 0, pedidos: Pedidos = { andar: null, prova: null }): Avanco {
  let resta = Math.min(AUSENCIA_MAXIMA, Math.max(0, segundos)) + passou
  let s = e
  let { andar, prova } = pedidos
  let lutas = 0, vitorias = 0, ouro = 0, xp = 0
  for (;;) {
    if (!s.prova && s.expedicao?.fase !== 'lutando') {
      if (prova) { s = iniciarProva(s, prova); prova = null }
      if (!s.prova) {
        if (andar !== null) { s = iniciarExpedicao(s, andar); andar = null }
        else s = s.expedicao ? seguir(s) : iniciarExpedicao(s)
      }
    }
    const luta = s.prova ? batalhaDaProva(s.prova) : batalhaDaExpedicao(s.expedicao!)
    if (resta < luta.duracao) return { estado: s, passou: resta, pedidos: { andar, prova }, lutas, vitorias, ouro, xp }
    if (s.prova) s = concluirProva(s)
    else {
      s = concluirBatalha(s, luta)
      lutas++
      if (luta.vitoria) vitorias++
      ouro += s.ultima!.ouro
      xp += s.ultima!.xp
    }
    resta -= luta.duracao + ENTRE_LUTAS + (luta.vitoria ? 0 : PAUSA_DA_DERROTA)
  }
}
