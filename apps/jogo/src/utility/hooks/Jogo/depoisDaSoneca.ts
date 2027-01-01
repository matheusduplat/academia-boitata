import { useJogo } from './useJogo'

/**
 * Mostra um aviso da partida. Com a janela da Soneca aberta, espera ela fechar: no celular, o aviso cobriria o "Continuar".
 * Se a partida for apagada antes disso, o aviso já não vale.
 */
export function depoisDaSoneca(mostrar: () => void) {
  if (!useJogo.getState().ganhoSoneca) return mostrar()
  const parar = useJogo.subscribe((s) => {
    if (s.ganhoSoneca) return
    parar()
    if (!s.escolhendo) mostrar()
  })
}
