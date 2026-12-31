import { Component, type ReactNode } from 'react'
import mascote from '@/assets/marca/mascote.svg'
import { Button } from '@/components/ui/button'
import { baixarCopia, textoGuardado } from '@/utility/copia'
import { recarregar } from '@/utility/jogador'

/** Página inteira de aviso, no lugar do jogo. */
export function Aviso({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div role="alert" className="moldura flex max-w-md flex-col gap-3 p-5 text-center">
        <img src={mascote} alt="" className="mx-auto h-28 w-auto" />
        <h1 className="font-heading text-2xl">{titulo}</h1>
        <p className="text-muted-foreground">{texto}</p>
        {children}
      </div>
    </main>
  )
}

/** Se uma tela quebrar, explica e oferece recarregar, em vez de deixar a página em branco. */
export class Falha extends Component<{ children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false }
  static getDerivedStateFromError = () => ({ falhou: true })

  render() {
    if (!this.state.falhou) return this.props.children
    const salvo = textoGuardado()
    return (
      <Aviso titulo="Um feitiço deu errado" texto="O jogo encontrou um problema e parou. Seu progresso está salvo neste navegador.">
        <Button className="h-12 text-lg" onClick={recarregar}>Recarregar o jogo</Button>
        {salvo !== null && <Button variant="secondary" className="h-11" onClick={() => baixarCopia(salvo)}>Guardar cópia do progresso</Button>}
      </Aviso>
    )
  }
}
