import { type Relatorio as IRelatorio } from '@boitata/combate'
import { COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { IconeRuna } from '../Runa'

const TITULO = {
  concluida: 'O Boitatá foi vencido!',
  recuo: 'O grupo voltou em segurança',
  derrota: 'O grupo caiu',
}

export function Relatorio({ relatorio: r }: { relatorio: IRelatorio }) {
  return (
    <div className="min-w-0" role="status">
      <h3 className="font-heading text-xl">{TITULO[r.desfecho]}</h3>
      <p className="mt-1 text-muted-foreground">
        Andar {r.andar}. Trouxe <strong className="text-foreground">{numero(r.ouro)} de ouro</strong> e {numero(r.xp)} de experiência.
        {r.desfecho === 'derrota' && ` Metade do ouro${r.perdidos ? ` e ${r.perdidos} ${r.perdidos > 1 ? 'achados ficaram' : 'achado ficou'}` : ' ficou'} no porão.`}
      </p>
      {(r.itens.length > 0 || r.runas.length > 0) && (
        <ul className="mt-2 flex flex-wrap gap-2 text-sm">
          {r.itens.map((i) => <li key={i.id} className="rounded-md bg-muted px-2 py-1" style={{ color: COR_RARIDADE[i.raridade] }}>{i.nome}</li>)}
          {r.runas.map((x, i) => <li key={i} className="grid size-8 place-items-center rounded-md bg-muted"><IconeRuna runa={x} /></li>)}
        </ul>
      )}
    </div>
  )
}
