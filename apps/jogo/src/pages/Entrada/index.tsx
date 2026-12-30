import { criarHeroi, type HeroiId } from '@boitata/combate'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { entrar, jogadores, limparNome, NOME_MAXIMO, NOME_MINIMO, temProgressoSemNome } from '@/utility/jogador'
import { Retrato } from '../Jogo/components/Retrato'

const ROSTOS: HeroiId[] = ['zuri', 'quiteria', 'tico']

/** Primeira tela: a pessoa diz o nome e começa. */
export default function Entrada({ aoEntrar }: { aoEntrar: () => void }) {
  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')
  const conhecidos = jogadores()

  const comecar = (n: string) => {
    if (limparNome(n).length < NOME_MINIMO) return setErro(`Use pelo menos ${NOME_MINIMO} letras.`)
    if (entrar(n)) aoEntrar()
    else setErro('Este navegador não está deixando salvar o progresso. Saia da janela anônima ou use outro navegador.')
  }
  const enviar = (e: FormEvent) => { e.preventDefault(); comecar(nome) }

  return (
    <div className="flex min-h-dvh flex-col bg-[radial-gradient(80%_60%_at_50%_30%,#2b5f6a,transparent)]">
      <div className="azulejo h-[22px] border-b-4 border-[#7a4a30]" aria-hidden />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-5 px-4 py-8">
        <div className="text-center">
          <h1 className="font-heading text-4xl sm:text-5xl">Academia Boitatá</h1>
          <p className="mt-2 text-muted-foreground">Monte um grupo de aprendizes de magia e explore as ruínas de uma Salvador encantada. Eles lutam sozinhos; você cuida da academia.</p>
        </div>
        <ul className="flex items-end justify-center gap-2" aria-hidden>
          {ROSTOS.map((h, i) => <li key={h} className={`overflow-hidden rounded-t-full border-4 border-[#c9b48c] ${i === 1 ? 'w-32' : 'w-24'}`}><Retrato aluno={criarHeroi(h, 1)} className="aspect-[4/5] w-full" /></li>)}
        </ul>
        <form onSubmit={enviar} className="moldura flex flex-col gap-3 p-4" noValidate>
          <label htmlFor="nome" className="font-semibold">Como quer ser chamado?</label>
          <input id="nome" name="nome" value={nome} maxLength={NOME_MAXIMO} autoComplete="nickname" autoCapitalize="words" enterKeyHint="go" autoFocus={matchMedia('(pointer: fine)').matches}
            onChange={(e) => { setNome(e.target.value); setErro('') }} aria-invalid={!!erro} aria-describedby="nome-ajuda"
            className="h-12 rounded-lg border-2 border-input bg-[#0e2429] px-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive" />
          <p id="nome-ajuda" role={erro ? 'alert' : undefined} className={`text-sm ${erro ? 'text-destructive' : 'text-muted-foreground'}`}>
            {erro || (temProgressoSemNome() ? 'O progresso que já existe neste navegador vai continuar com este nome.' : 'Não precisa de senha. O progresso fica salvo neste navegador.')}
          </p>
          <Button type="submit" className="h-12 text-lg">Jogar</Button>
        </form>
        {conhecidos.length > 0 && (
          <section aria-label="Quem já jogou aqui" className="flex flex-col items-center gap-2">
            <p className="text-sm text-muted-foreground">Continuar como</p>
            <div className="flex flex-wrap justify-center gap-2">{conhecidos.slice(0, 6).map((n) => <Button key={n} variant="secondary" className="h-11 px-4" onClick={() => comecar(n)}>{n}</Button>)}</div>
          </section>
        )}
      </main>
    </div>
  )
}
