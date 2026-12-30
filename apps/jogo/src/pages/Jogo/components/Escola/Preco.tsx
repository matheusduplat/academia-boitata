import { Button } from '@/components/ui/button'
import { numero } from '@/utility/enumsAndObject/visual'
import { soar } from '@/utility/som'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Moeda } from '../Moeda'

/** Botão de compra: mostra o preço e, se o ouro não dá, quanto falta. */
export function Preco({ acao, custo, rotulo, aoComprar }: { acao: string; custo: number; rotulo: string; aoComprar: () => void }) {
  const ouro = useJogo((s) => s.jogo.ouro)
  const falta = custo - ouro
  return (
    <div>
      <Button className="h-11 w-full gap-2 px-3" variant={falta > 0 ? 'secondary' : 'default'} disabled={falta > 0} aria-label={`${rotulo}, ${numero(custo)} de ouro`} onClick={() => { soar('ouro'); aoComprar() }}>
        {acao} <span className="flex items-center gap-1 tabular-nums"><Moeda className="size-4.5" /> {numero(custo)}</span>
      </Button>
      {falta > 0 && <p className="mt-1 text-center text-xs text-muted-foreground tabular-nums">Faltam {numero(falta)} de ouro</p>}
    </div>
  )
}
