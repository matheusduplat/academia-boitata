import { useEffect } from 'react'
import { useJogo } from './useJogo'

/** Com a aba escondida a batalha pausa; ao voltar, o tempo fora conta como Modo Soneca. */
export function usePresenca() {
  useEffect(() => {
    const { voltar, marcarPresenca } = useJogo.getState()
    voltar()
    const relogio = setInterval(() => document.visibilityState === 'visible' && marcarPresenca(), 10_000)
    const mudou = () => (document.visibilityState === 'visible' ? voltar() : marcarPresenca())
    document.addEventListener('visibilitychange', mudou)
    return () => {
      clearInterval(relogio)
      document.removeEventListener('visibilitychange', mudou)
    }
  }, [])
}
