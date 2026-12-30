import type { ReactElement, ReactNode } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const CAIXA = 'block w-auto max-w-72 rounded-lg border-2 border-[#7a4a30] bg-[#0f2b31] p-3 text-left text-sm leading-snug text-foreground shadow-lg'

function Conteudo({ titulo, cor, children }: { titulo?: ReactNode; cor?: string; children: ReactNode }) {
  return (
    <>
      {titulo && <strong className="mb-1 block text-base" style={{ color: cor }}>{titulo}</strong>}
      {Array.isArray(children) ? children.map((c, i) => c && <span key={i} className="mt-1 block first:mt-0">{c}</span>) : <span className="block">{children}</span>}
    </>
  )
}

/** Palavra com explicação: abre ao passar o mouse, ao focar com o teclado e ao tocar. O pontilhado avisa que há algo ali. */
export function Ajuda({ alvo, titulo, cor, className, children }: { alvo: ReactNode; titulo?: ReactNode; cor?: string; className?: string; children: ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger openOnHover delay={150} closeDelay={80}
        className={cn('cursor-help rounded-sm text-left underline decoration-current/45 decoration-dotted decoration-[1.5px] underline-offset-4 outline-none hover:decoration-current focus-visible:ring-3 focus-visible:ring-ring', className)}>
        {alvo}
      </PopoverTrigger>
      <PopoverContent side="top" sideOffset={8} className={CAIXA} initialFocus={false}><Conteudo titulo={titulo} cor={cor}>{children}</Conteudo></PopoverContent>
    </Popover>
  )
}

/** Explicação de algo que já é um botão: só mouse e teclado, para o toque continuar fazendo a ação. */
export function AjudaDoBotao({ botao, titulo, cor, lado = 'top', children }: { botao: ReactElement; titulo?: ReactNode; cor?: string; lado?: 'top' | 'bottom'; children: ReactNode }) {
  return (
    <TooltipProvider delay={250}>
      <Tooltip>
        <TooltipTrigger render={botao} />
        <TooltipContent side={lado} sideOffset={8} className={CAIXA}><Conteudo titulo={titulo} cor={cor}>{children}</Conteudo></TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
