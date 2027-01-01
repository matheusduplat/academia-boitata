import { Bell, Check, Coins, GraduationCap, Shirt, Sparkles, Swords, TriangleAlert, Trophy, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { avisar, fecharAviso, useAvisos, type Aviso, type IconeDoAviso } from '@/utility/avisos'

const ICONES: Record<IconeDoAviso, [LucideIcon, string]> = {
  sino: [Bell, '#ffd98a'], certo: [Check, '#a9f57e'], erro: [TriangleAlert, '#ff9d9d'], meta: [Trophy, '#ffd98a'], pessoa: [GraduationCap, '#ffb45c'],
  luta: [Swords, '#ff9b80'], ouro: [Coins, '#ffd98a'], magia: [Sparkles, '#c8a6ff'], item: [Shirt, '#8fd0ff'],
}

function Linha({ aviso: a, parado, curto }: { aviso: Aviso; parado: boolean; curto: boolean }) {
  const [Icone, cor] = ICONES[a.icone]
  const resta = useRef(a.duration)
  const acao = a.action && <button type="button" onClick={() => { fecharAviso(a.id); a.action!.onClick() }} className={cn('h-9 shrink-0 cursor-pointer rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring', a.description ? 'mt-1.5' : 'self-center')}>{a.action.label}</button>
  useEffect(() => {
    if (parado) return
    const desde = Date.now()
    const fim = setTimeout(() => fecharAviso(a.id), resta.current)
    return () => { clearTimeout(fim); resta.current = Math.max(1000, resta.current - (Date.now() - desde)) }
  }, [parado, a.id])
  return (
    <li data-aviso className="flex animate-in items-start gap-2.5 py-2 pr-1 pl-3 duration-300 fade-in slide-in-from-bottom-4">
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full border-2 bg-[#0a1d22]" style={{ borderColor: cor, color: cor }}><Icone className="size-4.5" aria-hidden /></span>
      <div className="min-w-0 flex-1 self-center">
        <p className="leading-snug font-semibold">{a.titulo}</p>
        {/* Com outro mais novo embaixo, este se encolhe para a pilha ocupar pouco da tela. */}
        {a.description && <p className={cn('text-sm leading-snug text-[#c9dcd8]', curto && 'line-clamp-1')}>{a.description}</p>}
        {a.description && acao}
      </div>
      {!a.description && acao}
      <button type="button" aria-label={`Fechar aviso: ${a.titulo}`} onClick={() => fecharAviso(a.id)} className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-[#c9dcd8] outline-none hover:bg-[#ffffff14] hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"><X className="size-5" aria-hidden /></button>
    </li>
  )
}

/** Todos os avisos em um quadro só, acima da navegação do celular. Param de contar o tempo com o dedo, o mouse ou o foco neles, e com a aba escondida. */
function Quadro({ avisos, alto }: { avisos: Aviso[]; alto?: boolean }) {
  const [dentro, setDentro] = useState(false)
  const [escondida, setEscondida] = useState(document.hidden)
  useEffect(() => {
    const mudou = () => setEscondida(document.hidden)
    document.addEventListener('visibilitychange', mudou)
    return () => document.removeEventListener('visibilitychange', mudou)
  }, [])
  // Ao fechar tudo, o mouse some de cima sem avisar que saiu.
  useEffect(() => { if (!avisos.length) setDentro(false) }, [avisos.length])
  return (
    <section aria-label={alto ? 'Avisos importantes' : 'Avisos'} aria-live="polite"
      onPointerEnter={() => setDentro(true)} onPointerLeave={() => setDentro(false)} onFocus={() => setDentro(true)} onBlur={() => setDentro(false)}
      className={cn('fixed z-100 mx-auto max-sm:inset-x-3 sm:w-96', alto ? 'top-[max(0.75rem,env(safe-area-inset-top))] sm:left-1/2 sm:-translate-x-1/2' : 'right-6 bottom-6 max-lg:bottom-[calc(5.25rem+env(safe-area-inset-bottom))]', !avisos.length && 'pointer-events-none')}>
      {avisos.length > 0 && (
        <div className="overflow-hidden rounded-2xl border-2 border-[#7a4a30] bg-[linear-gradient(#1f4a52,#14343a)] text-[#eef6f1] shadow-[inset_0_0_0_1px_#ffd98a40,0_12px_32px_#000b]">
          {avisos.length > 1 && (
            <p className="flex items-center justify-between border-b border-[#ffffff1f] bg-[#0a1d2266] pl-3 text-sm text-[#c9dcd8]">{avisos.length} avisos
              <button type="button" onClick={avisar.limpar} className="h-9 cursor-pointer rounded-lg px-3 font-semibold text-[#ffd98a] outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset">Fechar todos</button>
            </p>
          )}
          <ul className="divide-y divide-[#ffffff1f]">{avisos.map((a, i) => <Linha key={a.id} aviso={a} parado={dentro || escondida} curto={i < avisos.length - 1} />)}</ul>
        </div>
      )}
    </section>
  )
}

export function Avisos() {
  const lista = useAvisos((s) => s.lista)
  return <><Quadro avisos={lista.filter((a) => a.alto)} alto /><Quadro avisos={lista.filter((a) => !a.alto)} /></>
}
