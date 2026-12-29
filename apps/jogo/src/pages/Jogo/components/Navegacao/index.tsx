import { alunosProntosParaProva, melhoriasNaMochila, metaAtual, metaCumprida, podeMatricular } from '@boitata/combate'
import { Backpack, BookOpen, School, Swords, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useJogo, type Aba } from '@/utility/hooks/Jogo/useJogo'

const ABAS = [
  { id: 'batalha', nome: 'Batalha', Icone: Swords },
  { id: 'alunos', nome: 'Alunos', Icone: Users },
  { id: 'mochila', nome: 'Mochila', Icone: Backpack },
  { id: 'grimorio', nome: 'Grimório', Icone: BookOpen },
  { id: 'escola', nome: 'Escola', Icone: School },
] satisfies { id: Aba; nome: string; Icone: typeof Users }[]

/** Barra fixa embaixo no celular; no computador fica no cabeçalho. */
export function Navegacao() {
  const { jogo, aba, definir } = useJogo()
  const meta = metaAtual(jogo)
  const metaPronta = !!meta && metaCumprida(jogo, meta)
  const avisos: Partial<Record<Aba, { n: number; texto: string }>> = {
    batalha: { n: metaPronta ? 1 : 0, texto: 'prêmio de meta para receber, ' },
    alunos: { n: alunosProntosParaProva(jogo), texto: 'com Prova de Mestre disponível, ' },
    mochila: { n: melhoriasNaMochila(jogo), texto: 'com melhoria para o grupo, ' },
    escola: { n: podeMatricular(jogo) ? 1 : 0, texto: 'matrícula disponível, ' },
  }
  return (
    <nav aria-label="Seções" className="flex gap-1 max-lg:fixed max-lg:border-t-4 max-lg:border-[#7a4a30] max-lg:bg-card max-lg:pt-1 max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-20 max-lg:px-2 max-lg:pb-[max(0.25rem,env(safe-area-inset-bottom))] max-lg:shadow-[0_-8px_24px_#0a1d2280]">
      {ABAS.map(({ id, nome, Icone }) => {
        const aviso = avisos[id]
        return (
          <button key={id} type="button" aria-current={id === aba ? 'page' : undefined} onClick={() => definir({ aba: id })}
            className={cn(
              'flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring lg:min-w-22 lg:text-sm',
              id === aba && 'bg-accent text-foreground shadow-[inset_0_-3px_0_var(--primary)]',
            )}>
            <span className="relative">
              <Icone className="size-5" aria-hidden />
              {!!aviso?.n && (
                <span className="absolute -top-1.5 -right-3 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[11px] leading-none font-bold text-primary-foreground tabular-nums">
                  {aviso.n}<span className="sr-only"> {aviso.texto}</span>
                </span>
              )}
            </span>
            {nome}
          </button>
        )
      })}
    </nav>
  )
}
