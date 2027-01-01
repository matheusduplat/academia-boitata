import { Dialog } from '@base-ui/react/dialog'
import { ganhoAoEquipar, equipar, grupoAtual, melhorado, MELHORIA_MAXIMA, NOME_MATERIA, NOME_RARIDADE, NOME_TIPO, passarItem, poderDeCombate, TIPOS_ITEM, type Aluno, type TipoItem } from '@boitata/combate'
import { ArrowLeftRight, ArrowRight, Gem, Shirt, Wand, X, Zap, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { avisar } from '@/utility/avisos'
import { COR_RARIDADE, COR_TEXTO_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { ArteItem, PoderLendario } from '../ArteItem'
import { Marcas, Melhoria } from '../Melhoria'
import { Retrato } from '../Retrato'

const ICONE: Record<TipoItem, LucideIcon> = { cajado: Wand, manto: Shirt, amuleto: Gem }

const sinal = (n: number) => <span className={n >= 0 ? 'text-[#a9f57e]' : 'text-[#ff9d9d]'}>{n >= 0 ? '+' : ''}{numero(n)}</span>

/** A quem entregar o item, com o que muda no poder dos dois. Quem já usa um do mesmo tipo troca. */
function Passar({ aluno, tipo, aoPassar }: { aluno: Aluno; tipo: TipoItem; aoPassar: () => void }) {
  const { jogo, aplicar } = useJogo()
  const item = aluno.equipamentos[tipo]!
  const noGrupo = (a: Aluno) => jogo.grupo.includes(a.id)
  const outros = jogo.alunos.filter((a) => a.id !== aluno.id).sort((a, b) => Number(noGrupo(b)) - Number(noGrupo(a)))
  const passar = (para: Aluno) => {
    const dele = para.equipamentos[tipo]
    aplicar((e) => passarItem(e, aluno.id, para.id, tipo))
    aoPassar()
    avisar.certo(`${para.nome} agora usa ${item.nome}.`, { icone: 'item', description: [dele && `${aluno.nome} ficou com ${dele.nome}.`, jogo.expedicao?.fase === 'lutando' && 'Vale a partir da próxima luta.'].filter(Boolean).join(' ') || undefined })
  }
  return (
    <ul className="flex flex-col gap-1.5" aria-label="Passar para">
      {outros.map((a) => {
        const depois = passarItem(jogo, aluno.id, a.id, tipo)
        const muda = (x: Aluno) => poderDeCombate(depois.alunos.find((y) => y.id === x.id)!) - poderDeCombate(x)
        const dele = a.equipamentos[tipo]
        return (
          <li key={a.id} className="flex items-center gap-2.5 rounded-lg bg-background p-1.5">
            <Retrato aluno={a} className="size-11 shrink-0 rounded-md" />
            <p className="min-w-0 flex-1 text-sm leading-tight">
              <strong className="block truncate text-base">{a.nome}{!noGrupo(a) && <span className="text-sm font-normal text-muted-foreground"> (reserva)</span>}</strong>
              <span className="block truncate text-muted-foreground">{dele ? <>Usa <span style={{ color: COR_RARIDADE[dele.raridade] }}>{dele.nome}</span></> : `Sem ${NOME_TIPO[tipo].toLowerCase()}`}</span>
              <span className="block text-muted-foreground tabular-nums">Poder {sinal(muda(a))}, e {aluno.nome} {sinal(muda(aluno))}</span>
            </p>
            <Button variant="secondary" className="h-10 shrink-0 px-3" aria-label={`${dele ? 'Trocar com' : 'Passar para'} ${a.nome}`} onClick={() => passar(a)}>{dele ? 'Trocar' : 'Passar'}</Button>
          </li>
        )
      })}
    </ul>
  )
}

/** O item de perto: atributos, o que a próxima melhoria traz e se há um melhor guardado. */
function Detalhe({ aluno, tipo, fechar }: { aluno: Aluno; tipo: TipoItem; fechar: () => void }) {
  const { jogo, aplicar } = useJogo()
  const [passando, setPassando] = useState(false)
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
      {jogo.alunos.length > 1 && (
        <div className="flex flex-col gap-2 border-t border-border pt-3">
          <Button variant="secondary" className="h-11 w-full" aria-expanded={passando} onClick={() => setPassando(!passando)}><ArrowLeftRight aria-hidden /> Passar para outra pessoa</Button>
          {passando && <Passar aluno={aluno} tipo={tipo} aoPassar={fechar} />}
        </div>
      )}
    </div>
  )
}

/** Uma linha por aluno com os três itens que ele usa; tocar em um abre o detalhe. */
export function ItensEmUso() {
  const { jogo, aplicar } = useJogo()
  const [aberto, setAberto] = useState<{ aluno: string; tipo: TipoItem } | null>(null)
  const grupo = grupoAtual(jogo)
  const alunos = [...grupo, ...jogo.alunos.filter((a) => !jogo.grupo.includes(a.id) && Object.keys(a.equipamentos).length > 0)]
  const dono = jogo.alunos.find((a) => a.id === aberto?.aluno)

  return (
    <div className="moldura p-4">
      <p className="mb-3 text-sm text-muted-foreground">Toque em um item para ver o que ele dá, melhorar ou passar para outra pessoa.</p>
      <label className="mb-3 flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl bg-muted px-3 py-2">
        <span><strong className="block text-sm">Equipar achados sozinho</strong><span className="block text-sm text-muted-foreground">{jogo.equiparSozinho ? 'Um item achado entra no lugar do que for mais fraco no grupo.' : 'Achados vão para Guardados, e você escolhe. Só ocupam lugar vazio.'}</span></span>
        <input type="checkbox" checked={!!jogo.equiparSozinho} onChange={(ev) => { const equiparSozinho = ev.target.checked; aplicar((e) => ({ ...e, equiparSozinho })) }} className="size-5 shrink-0 accent-[#ff8163]" />
      </label>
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
            {dono && aberto && <Detalhe aluno={dono} tipo={aberto.tipo} fechar={() => setAberto(null)} />}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
