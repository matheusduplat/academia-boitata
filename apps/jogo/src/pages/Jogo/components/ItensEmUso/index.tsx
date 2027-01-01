import { Dialog } from '@base-ui/react/dialog'
import { ganhoAoEquipar, equipar, grupoAtual, melhorado, MELHORIA_MAXIMA, NOME_MATERIA, NOME_RARIDADE, NOME_TIPO, poderDeCombate, TIPOS_ITEM, type Aluno, type TipoItem } from '@boitata/combate'
import { ArrowRight, Gem, Shirt, Wand, X, Zap, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { COR_RARIDADE, COR_TEXTO_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { ArteItem, PoderLendario } from '../ArteItem'
import { Marcas, Melhoria } from '../Melhoria'
import { Retrato } from '../Retrato'

const ICONE: Record<TipoItem, LucideIcon> = { cajado: Wand, manto: Shirt, amuleto: Gem }

/** O item de perto: atributos, o que a próxima melhoria traz e se há um melhor guardado. */
function Detalhe({ aluno, tipo }: { aluno: Aluno; tipo: TipoItem }) {
  const { jogo, aplicar } = useJogo()
  const item = aluno.equipamentos[tipo]
  if (!item) return null
  const cor = COR_RARIDADE[item.raridade]
  const poder = poderDeCombate(aluno)
  const noMaximo = (item.melhoria ?? 0) >= MELHORIA_MAXIMA
  const poderDepois = poderDeCombate({ ...aluno, equipamentos: { ...aluno.equipamentos, [tipo]: melhorado(item) } })
  const outro = jogo.itens.filter((i) => i.tipo === tipo).map((i) => ({ i, ganho: ganhoAoEquipar(aluno, i) })).sort((a, b) => b.ganho - a.ganho)[0]
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4 rounded-xl p-3" style={{ background: `radial-gradient(90% 140% at 15% 50%, ${cor}55, transparent), var(--muted)` }}>
        {/* A chave muda a cada melhoria, e o item "salta". */}
        <span key={item.melhoria ?? 0} className="animate-in duration-300 zoom-in-75"><ArteItem item={item} className="size-24" /></span>
        <div className="min-w-0 flex-1">
          <Dialog.Title className="font-heading text-xl leading-tight" style={{ color: cor }}>{item.nome}{!!item.melhoria && ` +${item.melhoria}`}</Dialog.Title>
          <Dialog.Description className="text-sm text-muted-foreground">{NOME_TIPO[tipo]} {NOME_RARIDADE[item.raridade].toLowerCase()}, nv. {item.nivel}. Com {aluno.nome}.</Dialog.Description>
          <Marcas item={item} className="mt-2.5" />
        </div>
      </div>
      <PoderLendario item={item} className="text-sm" />
      <p className="flex items-center justify-between gap-2 rounded-lg bg-background px-3 py-2">
        <span className="flex items-center gap-1.5 text-sm"><Zap className="size-4 text-[#ffd98a]" aria-hidden /> Poder de {aluno.nome}</span>
        <strong className="flex items-center gap-1.5 tabular-nums">{numero(poder)}{!noMaximo && <><ArrowRight className="size-4 text-muted-foreground" role="img" aria-label="passa para" /><span className="text-[#a9f57e]">{numero(poderDepois)}</span></>}</strong>
      </p>
      <Melhoria aluno={aluno} item={item} />
      {outro && outro.ganho > 0 && (
        <div className="flex items-center gap-3 border-t border-border pt-3">
          <ArteItem item={outro.i} className="size-12" />
          <p className="min-w-0 flex-1 text-sm leading-tight">Há um melhor guardado: <strong style={{ color: COR_RARIDADE[outro.i.raridade] }}>{outro.i.nome}</strong>, {NOME_RARIDADE[outro.i.raridade].toLowerCase()}, <span className="text-[#a9f57e]">+{numero(outro.ganho)} de poder</span></p>
          <Button variant="secondary" className="h-10 px-3" onClick={() => aplicar((e) => equipar(e, aluno.id, outro.i.id))}>Trocar</Button>
        </div>
      )}
    </div>
  )
}

/** Uma linha por aluno com os três itens que ele usa; tocar em um abre o detalhe. */
export function ItensEmUso() {
  const { jogo } = useJogo()
  const [aberto, setAberto] = useState<{ aluno: string; tipo: TipoItem } | null>(null)
  const grupo = grupoAtual(jogo)
  const alunos = [...grupo, ...jogo.alunos.filter((a) => !jogo.grupo.includes(a.id) && Object.keys(a.equipamentos).length > 0)]
  const dono = jogo.alunos.find((a) => a.id === aberto?.aluno)

  return (
    <div className="moldura p-4">
      <p className="mb-3 text-sm text-muted-foreground">Toque em um item para ver o que ele dá e melhorar.</p>
      <ul className="grid gap-3 lg:grid-cols-2">
        {alunos.map((a) => (
          <li key={a.id} className="flex items-center gap-2.5 rounded-xl bg-muted p-2.5">
            <div className="w-16 shrink-0 text-center sm:w-20">
              <Retrato aluno={a} className="mx-auto size-14 rounded-lg" />
              <strong className="mt-1 block text-sm leading-tight wrap-break-word">{a.nome}</strong>
              <span className="block truncate text-xs" style={{ color: COR_TEXTO_MATERIA[a.materia] }}>{jogo.grupo.includes(a.id) ? NOME_MATERIA[a.materia] : 'Reserva'}</span>
            </div>
            <ul className="grid min-w-0 flex-1 grid-cols-3 gap-2" aria-label={`Itens de ${a.nome}`}>
              {TIPOS_ITEM.map((t) => {
                const item = a.equipamentos[t]
                const Icone = ICONE[t]
                if (!item) return <li key={t} className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border text-center text-xs text-muted-foreground"><Icone className="size-5 opacity-60" aria-hidden /> Sem {NOME_TIPO[t].toLowerCase()}</li>
                return (
                  <li key={t}>
                    <button type="button" onClick={() => setAberto({ aluno: a.id, tipo: t })} aria-label={`Ver ${item.nome}, ${NOME_RARIDADE[item.raridade].toLowerCase()}, de ${a.nome}`}
                      className="flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-lg bg-background p-1.5 outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring">
                      <ArteItem item={item} className="size-14 sm:size-16" />
                      <Marcas item={item} className="w-full px-1" />
                      <span className="text-center text-xs leading-tight font-semibold text-muted-foreground"><span className="block" style={{ color: COR_RARIDADE[item.raridade] }}>{NOME_RARIDADE[item.raridade]}</span> nv. {item.nivel}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ul>
      <Dialog.Root open={!!aberto} onOpenChange={(sim) => !sim && setAberto(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-[#06121699] backdrop-blur-xs transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
          {/* No celular sobe de baixo, perto do polegar; no computador fica no meio. */}
          <Dialog.Popup className="fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-2xl border-4 border-b-0 border-[#7a4a30] bg-card p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] outline-none transition-[translate,opacity] duration-200 data-ending-style:translate-y-full data-starting-style:translate-y-full sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-105 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:border-b-4 sm:pb-4 sm:data-ending-style:-translate-y-1/2 sm:data-ending-style:opacity-0 sm:data-starting-style:-translate-y-1/2 sm:data-starting-style:opacity-0">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-muted-foreground">Item em uso</span>
              <Dialog.Close aria-label="Fechar" className="-m-1 grid size-11 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"><X className="size-5" aria-hidden /></Dialog.Close>
            </div>
            {dono && aberto && <Detalhe aluno={dono} tipo={aberto.tipo} />}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
