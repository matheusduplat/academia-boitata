import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Aviso } from '@/pages/Falha'
import { reconhecer } from '@/utility/conta'
import { preparar, type Preparo } from '@/utility/nuvem'
import { Entrar } from './Entrar'

type Passo = { tipo: 'abrindo' | 'entrar' } | Preparo

/** O que vem antes do jogo quando há contas: entrar e buscar o progresso. */
export default function Conta({ jogo, abrindo }: { jogo: ReactNode; abrindo: ReactNode }) {
  const [passo, setPasso] = useState<Passo>({ tipo: 'abrindo' })
  useEffect(() => {
    if (passo.tipo !== 'abrindo') return
    let vale = true
    void (async () => {
      const quem = await reconhecer()
      // O endereço da carta de troca de senha vale mesmo para quem já está dentro.
      const trocando = quem !== 'sem-conexao' && new URLSearchParams(location.search).has('senha')
      const proximo: Passo = trocando ? { tipo: 'entrar' } : quem === 'dentro' ? await preparar() : { tipo: quem === 'fora' ? 'entrar' : 'sem-conexao' }
      if (vale) setPasso(proximo.tipo === 'sessao' ? { tipo: 'entrar' } : proximo)
    })()
    return () => { vale = false }
  }, [passo])
  const abrir = () => { scrollTo(0, 0); setPasso({ tipo: 'abrindo' }) }

  switch (passo.tipo) {
    case 'abrindo': return abrindo
    case 'pronto': return jogo
    case 'sem-conexao': return (
      <Aviso titulo="Não deu para falar com o servidor" texto="Confira a internet. Seu progresso está guardado na sua conta.">
        <Button className="h-12 text-lg" onClick={abrir}>Tentar de novo</Button>
      </Aviso>
    )
    case 'sem-espaco': return (
      <Aviso titulo="Este navegador não está deixando salvar" texto="Pode faltar espaço, ou a janela é anônima. Seu progresso continua na sua conta.">
        <Button className="h-12 text-lg" onClick={abrir}>Tentar de novo</Button>
      </Aviso>
    )
    default: return <Entrar aoEntrar={abrir} />
  }
}
