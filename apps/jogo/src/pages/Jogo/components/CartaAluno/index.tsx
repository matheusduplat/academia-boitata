import { cargoDe, NOME_MATERIA, poderDeCombate, prontoParaProva, type Aluno } from '@boitata/combate'
import { ArrowLeftRight, Crown, Zap } from 'lucide-react'
import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { COR_MATERIA, COR_TEXTO_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { Retrato } from '../Retrato'

interface Props {
  aluno: Aluno
  aberto?: boolean
  /** Pode receber a troca em andamento; `diferenca` é quanto muda o poder do grupo. */
  alvo?: boolean
  diferenca?: number | null
  sobre?: boolean
  apagado?: boolean
  aoClicar?: () => void
  pegar?: HTMLAttributes<HTMLElement>
}

/** Carta de um aluno ou professor, igual no grupo e na reserva. */
export function CartaAluno({ aluno: a, aberto, alvo, diferenca, sobre, apagado, aoClicar, pegar }: Props) {
  const cor = COR_MATERIA[a.materia]
  return (
    <button type="button" {...pegar} data-alvo={alvo || undefined} onClick={aoClicar} aria-pressed={aberto}
      aria-label={`${alvo ? 'Trocar com ' : ''}${a.nome}, ${cargoDe(a)} de ${NOME_MATERIA[a.materia]}, nível ${a.nivel}, poder ${poderDeCombate(a)}`}
      style={{ borderColor: alvo || aberto ? '#ffe08a' : cor, background: `linear-gradient(${cor}33, #12313799 65%)` }}
      className={cn(
        'relative block w-full cursor-grab touch-manipulation overflow-hidden rounded-t-[2.2rem] rounded-b-lg border-2 text-center outline-none transition-[translate,scale,opacity,box-shadow] select-none [-webkit-touch-callout:none] hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring',
        aberto && 'shadow-[0_0_0_2px_#ffe08a,0_0_18px_#ffe08a66]',
        alvo && 'cursor-pointer border-dashed shadow-[0_0_16px_#ffe08a55]',
        sobre && 'scale-105 border-solid shadow-[0_0_0_3px_#ffe08a,0_0_24px_#ffe08a99]',
        apagado && 'opacity-35',
      )}>
      <span className="relative block">
        <Retrato aluno={a} className="pointer-events-none aspect-square w-full" />
        <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded bg-[#0a1d22] px-1.5 py-0.5 text-xs font-bold whitespace-nowrap tabular-nums">Nv {a.nivel}</span>
        {prontoParaProva(a) && !alvo && <span className="absolute top-5 right-1 rounded bg-primary px-1.5 max-sm:px-1 py-0.5 text-xs font-bold text-primary-foreground"><Crown className="size-4 sm:hidden" role="img" aria-label="Pode fazer a Prova de Mestre" /><span className="max-sm:hidden">Prova!</span></span>}
        {alvo && (
          <span className="absolute inset-0 grid place-items-center bg-[#0a1d2299] pb-4">
            <span className="flex flex-col items-center gap-1 font-bold">
              <ArrowLeftRight className="size-6 text-[#ffe08a]" aria-hidden />
              {diferenca != null && <span className={cn('rounded bg-[#0a1d22e6] px-1.5 text-sm tabular-nums', diferenca >= 0 ? 'text-[#a9f57e]' : 'text-[#ff9d9d]')}>{diferenca >= 0 ? '+' : ''}{numero(diferenca)}</span>}
            </span>
          </span>
        )}
      </span>
      <span className="mt-3.5 flex items-center justify-center px-0.5 text-sm leading-tight font-semibold max-sm:min-h-[2lh]"><span className="line-clamp-2 sm:line-clamp-1">{a.nome}</span></span>
      <span className={cn('mx-auto my-0.5 block w-fit rounded px-1 text-[11px] leading-4 font-bold sm:px-1.5 sm:text-xs', a.heroi ? 'bg-[#ffd98a] text-[#2b1a08]' : 'bg-[#0a1d22] text-[#c9dcd8]')}>{cargoDe(a)}</span>
      <span className="block truncate px-1 text-xs font-semibold" style={{ color: COR_TEXTO_MATERIA[a.materia] }}>{NOME_MATERIA[a.materia]}</span>
      <span className="flex items-center justify-center gap-0.5 pb-1.5 text-sm font-semibold text-[#ffd98a] tabular-nums"><Zap className="size-3.5" aria-hidden />{numero(poderDeCombate(a))}</span>
    </button>
  )
}
