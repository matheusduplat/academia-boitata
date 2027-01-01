import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Aviso } from '@/pages/Falha'
import { recarregar } from '@/utility/jogador'
import { calar } from '@/utility/som'

/** Fica no lugar do jogo quando outra aba ou outro aparelho abre o mesmo progresso, para um não gravar por cima do outro. */
export function OutraAba({ aparelho = false }: { aparelho?: boolean }) {
  useEffect(calar, [])
  return (
    <Aviso titulo={aparelho ? 'O jogo foi aberto em outro lugar' : 'O jogo está aberto em outra aba'} texto={`Seu progresso continua lá. Para não misturar as duas partidas, ${aparelho ? 'este aparelho' : 'esta aba'} parou.`}>
      <Button className="h-12 text-lg" onClick={recarregar}>Jogar aqui</Button>
    </Aviso>
  )
}
