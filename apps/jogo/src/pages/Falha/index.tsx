import { Component, type ReactNode } from 'react'
import mascote from '@/assets/marca/mascote.svg'
import { Button } from '@/components/ui/button'

/** Se uma tela quebrar, explica e oferece recarregar, em vez de deixar a página em branco. */
export class Falha extends Component<{ children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false }
  static getDerivedStateFromError = () => ({ falhou: true })

  render() {
    if (!this.state.falhou) return this.props.children
    return (
      <main className="grid min-h-dvh place-items-center p-4">
        <div role="alert" className="moldura flex max-w-md flex-col gap-3 p-5 text-center">
          <img src={mascote} alt="" className="mx-auto h-28 w-auto" />
          <h1 className="font-heading text-2xl">Um feitiço deu errado</h1>
          <p className="text-muted-foreground">O jogo encontrou um problema e parou. Seu progresso está salvo neste navegador.</p>
          <Button className="h-12 text-lg" onClick={() => location.reload()}>Recarregar o jogo</Button>
        </div>
      </main>
    )
  }
}
