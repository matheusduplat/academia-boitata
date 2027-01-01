import { ATRIBUTOS, custoMelhoria, MELHORIA_MAXIMA, melhorado, melhorarEquipado, NOME_ATRIBUTO, type Aluno, type Item } from '@boitata/combate'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { numero } from '@/utility/enumsAndObject/visual'
import { soar } from '@/utility/som'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Moeda } from '../Moeda'

/** Abaixo de 20, com uma casa: o inteiro esconderia o aumento ou prometeria mais do que vem. */
const exato = (n: number) => (n < 20 ? n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : numero(n))

/** Cinco marcas que acendem a cada melhoria. */
export function Marcas({ item, className }: { item: Item; className?: string }) {
  const n = item.melhoria ?? 0
  return <p className={cn('flex gap-1', className)} role="img" aria-label={`Melhoria ${n} de ${MELHORIA_MAXIMA}`}>{Array.from({ length: MELHORIA_MAXIMA }, (_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < n ? 'bg-[#ffd35c] shadow-[0_0_6px_#ffd35c99]' : 'bg-[#33666f]'}`} />)}</p>
}

/** Atributos do item em uso, quanto cada um ganha na próxima melhoria e o botão para melhorar. */
export function Melhoria({ aluno, item }: { aluno: Aluno; item: Item }) {
  const { jogo, aplicar } = useJogo()
  const noMaximo = (item.melhoria ?? 0) >= MELHORIA_MAXIMA
  const custo = custoMelhoria(item)
  const depois = melhorado(item)
  const falta = custo - jogo.ouro
  return (
    <div className="flex flex-1 flex-col gap-2.5 text-sm">
      <ul className="flex flex-1 flex-col gap-1">
        {ATRIBUTOS.filter((a) => item.bonus[a]).map((a) => {
          return (
            <li key={a} className="flex flex-wrap items-center justify-between gap-x-2">
              <span className="text-muted-foreground">{NOME_ATRIBUTO[a]}</span>
              <strong className="flex items-center gap-1 whitespace-nowrap tabular-nums">+{exato(item.bonus[a]!)}{!noMaximo && <><ArrowRight className="size-3.5 text-muted-foreground" role="img" aria-label="passa para" /><span className="text-[#a9f57e]">+{exato(depois.bonus[a]!)}</span></>}</strong>
            </li>
          )
        })}
      </ul>
      {noMaximo ? <p className="grid h-11 place-items-center font-semibold text-[#ffd98a]">No máximo</p> : (
        <div>
          <Button variant={falta > 0 ? 'secondary' : 'default'} className="h-11 w-full gap-1.5 px-1" disabled={falta > 0} aria-label={`Melhorar ${item.nome} por ${custo} de ouro`} onClick={() => { soar('melhoria'); aplicar((e) => melhorarEquipado(e, aluno.id, item.tipo)) }}>Melhorar <Moeda className="size-4.5" />{numero(custo)}</Button>
          {falta > 0 && <p className="mt-1 text-center text-xs text-muted-foreground">Faltam {numero(falta)} de ouro</p>}
        </div>
      )}
    </div>
  )
}
