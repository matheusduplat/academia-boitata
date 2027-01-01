import { metaAtual, metasCumpridas, NOME_RUNA, receberMetas } from '@boitata/combate'
import { useEffect } from 'react'
import { avisar } from '@/utility/avisos'
import { numero } from '@/utility/enumsAndObject/visual'
import { soar } from '@/utility/som'
import { depoisDaSoneca } from './depoisDaSoneca'
import { useJogo } from './useJogo'

/** Entrega o prêmio assim que a meta é cumprida e avisa qual é a próxima. */
export function useMetas() {
  const jogo = useJogo((s) => s.jogo)
  const aplicar = useJogo((s) => s.aplicar)
  useEffect(() => {
    const metas = metasCumpridas(useJogo.getState().jogo)
    if (metas.length === 0) return
    aplicar(receberMetas)
    soar('meta')
    const ouro = metas.reduce((s, m) => s + m.premio.ouro, 0)
    const runas = metas.flatMap((m) => m.premio.runa ?? [])
    const proxima = metaAtual(useJogo.getState().jogo)
    const premio = runas.length === 1 ? ` e uma Runa de ${NOME_RUNA[runas[0]!]}` : runas.length > 1 ? ` e ${runas.length} runas` : ''
    depoisDaSoneca(() => avisar.certo(metas.length === 1 ? `Meta cumprida: ${metas[0]!.titulo}` : `${metas.length} metas cumpridas!`, {
      description: `Você ganhou ${numero(ouro)} de ouro${premio}.${proxima ? ` Próxima meta: ${proxima.titulo}.` : ''}`, duration: 6000, icone: 'meta',
    }))
  }, [jogo, aplicar])
}
