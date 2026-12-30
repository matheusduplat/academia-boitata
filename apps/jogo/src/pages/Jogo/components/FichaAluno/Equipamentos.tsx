import { ATRIBUTOS, custoMelhoria, MELHORIA_MAXIMA, melhorarEquipado, NOME_ATRIBUTO, NOME_RARIDADE, NOME_TIPO, TIPOS_ITEM, type Aluno, type TipoItem } from '@boitata/combate'
import { Coins, Gem, Shirt, Wand, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'

const ICONE: Record<TipoItem, LucideIcon> = { cajado: Wand, manto: Shirt, amuleto: Gem }

export function Equipamentos({ aluno }: { aluno: Aluno }) {
  const { jogo, aplicar } = useJogo()
  return (
    <div>
      <h4 className="mb-2 font-heading text-lg"><Ajuda alvo="Equipamentos" titulo="Equipamentos">{['A equipe veste sozinha os itens melhores que acha.', `Cada item pode ser melhorado ${MELHORIA_MAXIMA} vezes com ouro.`]}</Ajuda></h4>
      <ul className="grid gap-2 text-sm sm:grid-cols-3">
        {TIPOS_ITEM.map((t) => {
          const item = aluno.equipamentos[t]
          const Icone = ICONE[t]
          if (!item) return (
            <li key={t} className="flex items-center gap-2 rounded-lg border-2 border-dashed p-2.5 text-muted-foreground sm:flex-col sm:justify-center"><Icone className="size-6 opacity-60" aria-hidden /> Sem {NOME_TIPO[t].toLowerCase()}</li>
          )
          const cor = COR_RARIDADE[item.raridade]
          const melhoria = item.melhoria ?? 0
          return (
            <li key={t} className="flex flex-col gap-2 rounded-lg border-2 p-2.5" style={{ borderColor: `${cor}99`, background: `linear-gradient(${cor}26, transparent 60%), var(--muted)` }}>
              <div className="flex items-start gap-2">
                <span className="grid size-10 shrink-0 place-items-center rounded-md bg-[#0a1d22b3]" style={{ color: cor }}><Icone className="size-6" aria-hidden /></span>
                <div className="min-w-0"><p className="leading-tight font-semibold" style={{ color: cor }}>{item.nome}</p><p className="text-xs text-muted-foreground">{NOME_RARIDADE[item.raridade]}, nv. {item.nivel}</p></div>
              </div>
              <p className="flex gap-1" role="img" aria-label={`Melhoria ${melhoria} de ${MELHORIA_MAXIMA}`}>{Array.from({ length: MELHORIA_MAXIMA }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < melhoria ? 'bg-[#ffd98a]' : 'bg-[#0a1d22]'}`} />)}</p>
              <ul className="flex-1">{ATRIBUTOS.filter((a) => item.bonus[a]).map((a) => <li key={a} className="flex justify-between gap-2"><span className="text-muted-foreground">{NOME_ATRIBUTO[a]}</span><strong className="tabular-nums">+{item.bonus[a]!.toLocaleString('pt-BR')}</strong></li>)}</ul>
              {melhoria >= MELHORIA_MAXIMA ? <p className="grid h-10 place-items-center font-semibold text-[#ffd98a]">No máximo</p> : (
                <Button variant="secondary" className="h-10 w-full gap-1 px-1" disabled={jogo.ouro < custoMelhoria(item)} aria-label={`Melhorar ${item.nome} por ${custoMelhoria(item)} de ouro`} onClick={() => aplicar((e) => melhorarEquipado(e, aluno.id, t))}>Melhorar <Coins className="text-[#ffd98a]" aria-hidden />{numero(custoMelhoria(item))}</Button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
