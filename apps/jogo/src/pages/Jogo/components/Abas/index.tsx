import { Tabs } from '@base-ui/react/tabs'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Moeda } from '../Moeda'

export interface AbaInterna<T extends string> { id: T; nome: string; Icone?: LucideIcon; /** Há ouro para algo ali: aparece como uma moeda, até a pessoa abrir a aba. */ aviso?: string; conteudo: ReactNode }

/** Abas dentro de uma tela: uma parte de cada vez, para ninguém precisar rolar tudo. */
export function Abas<T extends string>({ rotulo, abas, atual, aoMudar }: { rotulo: string; abas: AbaInterna<T>[]; atual: T; aoMudar: (id: T) => void }) {
  return (
    <Tabs.Root value={atual} onValueChange={(v) => aoMudar(v as T)} className="flex min-w-0 flex-col gap-4">
      <Tabs.List aria-label={rotulo} className="flex gap-1 rounded-xl bg-[#0a1d22] p-1">
        {abas.map(({ id, nome, Icone, aviso }) => (
          <Tabs.Tab key={id} value={id} className="flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-1 font-semibold text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring aria-selected:bg-accent aria-selected:text-foreground aria-selected:shadow-[inset_0_-3px_0_var(--primary)]">
            {Icone && <Icone className="size-4 shrink-0" aria-hidden />}{nome}
            {aviso && id !== atual && <><Moeda className="size-4" /><span className="sr-only">, {aviso}</span></>}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {abas.map(({ id, conteudo }) => <Tabs.Panel key={id} value={id} className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring">{conteudo}</Tabs.Panel>)}
    </Tabs.Root>
  )
}
