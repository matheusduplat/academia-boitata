import { metaAtual, metaCumprida, METAS, receberMeta } from '@boitata/combate'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { IconeRuna } from '../Runa'

export function Metas() {
  const { jogo, aba, aplicar, definir } = useJogo()
  const meta = metaAtual(jogo)
  if (!meta) return null
  const pronta = metaCumprida(jogo, meta)
  const atual = Math.min(meta.alvo, meta.atual(jogo))
  const { ouro, runa } = meta.premio

  return (
    <section className="flex flex-wrap items-center gap-x-5 gap-y-3 moldura px-4 py-3" aria-label="Meta atual">
      <div className="min-w-0 flex-1 basis-56">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-semibold">{meta.titulo}</h2>
          <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{atual} de {meta.alvo}</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={meta.titulo} aria-valuenow={atual} aria-valuemin={0} aria-valuemax={meta.alvo}>
          <div className="h-full rounded-full bg-[#ffd98a] transition-all duration-500" style={{ width: `${(atual / meta.alvo) * 100}%` }} />
        </div>
      </div>
      <p className="flex items-center gap-1.5 text-sm">
        Prêmio: <strong>{numero(ouro)} de ouro</strong>{runa && <> e <IconeRuna runa={runa} /></>}
      </p>
      {pronta ? (
        <Button className="h-10 px-4" onClick={() => { aplicar((e) => receberMeta(e, meta.id)); toast.success(`Meta cumprida: ${meta.titulo}`) }}>Receber prêmio</Button>
      ) : meta.onde !== aba && meta.onde !== 'batalha' ? (
        <Button variant="secondary" className="h-10 px-4" onClick={() => definir({ aba: meta.onde })}>Ir para lá</Button>
      ) : null}
      <span className="sr-only">{jogo.metas.length} de {METAS.length} metas concluídas</span>
    </section>
  )
}
