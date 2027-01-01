import { useEffect, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Fachada } from '@/pages/Entrada'
import { Aviso } from '@/pages/Falha'
import { reconhecer } from '@/utility/conta'
import { numero } from '@/utility/enumsAndObject/visual'
import { preparar, type Opcao, type Preparo } from '@/utility/nuvem'
import { Entrar } from './Entrar'

type Passo = { tipo: 'abrindo' | 'entrar' } | Preparo

/** O que vem antes do jogo quando há contas: entrar, e decidir com qual progresso continuar. */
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
    case 'escolher': return <QualProgresso {...passo} aoEscolher={(usar) => { try { usar(); scrollTo(0, 0); setPasso({ tipo: 'pronto' }) } catch { setPasso({ tipo: 'sem-espaco' }) } }} />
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

const quando = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' })

function QualProgresso({ opcoes, doZero, aoEscolher }: { opcoes: Opcao[]; doZero: (() => void) | null; aoEscolher: (usar: () => void) => void }) {
  return (
    <Fachada>
      <section className="moldura flex flex-col gap-3 p-4" aria-labelledby="qual">
        <h2 id="qual" className="font-heading text-2xl">{opcoes.length > 1 ? 'Com qual progresso quer continuar?' : 'Levar este progresso para a sua conta?'}</h2>
        <p className="text-sm text-muted-foreground">{opcoes.length > 1 ? 'A conta guarda um progresso só. ' : ''}O que estiver neste navegador não será apagado.</p>
        <ul className="flex flex-col gap-2">
          {opcoes.map(({ chave, titulo, quando: hora, salvo: { jogo }, usar }) => (
            <li key={chave}>
              <button type="button" onClick={() => aoEscolher(usar)} className="w-full cursor-pointer rounded-lg border-2 border-input bg-[#0e2429] p-3 text-left outline-none hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">
                <strong className="block">{titulo}</strong>
                <span className="block text-sm">{jogo.maiorAndar ? `Venceu até o andar ${jogo.maiorAndar}` : 'Ainda no primeiro andar'}, {jogo.alunos.length} na academia, nível mais alto {Math.max(...jogo.alunos.map((a) => a.nivel))}, {numero(jogo.ouro)} de ouro</span>
                <span className="block text-sm text-muted-foreground">Jogado por último em {quando.format(hora)}</span>
              </button>
            </li>
          ))}
        </ul>
        {doZero && <Button variant="ghost" className="h-11 text-muted-foreground" onClick={() => aoEscolher(doZero)}>Não, começar do zero</Button>}
      </section>
    </Fachada>
  )
}
