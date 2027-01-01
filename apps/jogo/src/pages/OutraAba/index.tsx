import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Aviso } from '@/pages/Falha'
import { recarregar } from '@/utility/jogador'
import { calar } from '@/utility/som'

/** Fica no lugar do jogo quando outra aba abre o mesmo progresso, para uma não gravar por cima da outra. */
export function OutraAba() {
  useEffect(calar, [])
  return (
    <Aviso titulo="O jogo está aberto em outra aba" texto="Seu progresso continua lá. Para não misturar as duas partidas, esta aba parou.">
      <Button className="h-12 text-lg" onClick={recarregar}>Jogar aqui</Button>
    </Aviso>
  )
}
