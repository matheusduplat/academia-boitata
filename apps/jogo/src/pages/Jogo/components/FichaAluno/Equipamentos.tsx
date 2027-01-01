import { MELHORIA_MAXIMA, NOME_RARIDADE, NOME_TIPO, TIPOS_ITEM, type Aluno, type TipoItem } from '@boitata/combate'
import { Gem, Shirt, Wand, type LucideIcon } from 'lucide-react'
import { COR_RARIDADE } from '@/utility/enumsAndObject/visual'
import { Ajuda } from '../Ajuda'
import { ArteItem, cartaoDaRaridade, PoderLendario } from '../ArteItem'
import { Marcas, Melhoria } from '../Melhoria'

const ICONE: Record<TipoItem, LucideIcon> = { cajado: Wand, manto: Shirt, amuleto: Gem }

export function Equipamentos({ aluno }: { aluno: Aluno }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold"><Ajuda alvo="Como funcionam os itens" titulo="Itens">{['O grupo veste sozinho os itens melhores que acha.', `Cada item pode ser melhorado ${MELHORIA_MAXIMA} vezes com ouro.`]}</Ajuda></h4>
      <ul className="grid gap-2 text-sm sm:grid-cols-3">
        {TIPOS_ITEM.map((t) => {
          const item = aluno.equipamentos[t]
          const Icone = ICONE[t]
          if (!item) return (
            <li key={t} className="flex items-center gap-2 rounded-lg border-2 border-dashed p-2.5 text-muted-foreground sm:flex-col sm:justify-center"><Icone className="size-6 opacity-60" aria-hidden /> Sem {NOME_TIPO[t].toLowerCase()}</li>
          )
          const cor = COR_RARIDADE[item.raridade]
          return (
            <li key={t} className="flex flex-col gap-2 rounded-lg border-2 bg-muted p-2.5" style={cartaoDaRaridade(item.raridade)}>
              <div className="flex items-start gap-2">
                <ArteItem item={item} className="sm:max-lg:size-12" />
                <div className="min-w-0"><p className="leading-tight font-semibold" style={{ color: cor }}>{item.nome}{!!item.melhoria && ` +${item.melhoria}`}</p><p className="text-xs text-muted-foreground">{NOME_RARIDADE[item.raridade]}, nv. {item.nivel}</p></div>
              </div>
              <PoderLendario item={item} className="text-xs" />
              <Marcas item={item} />
              <Melhoria aluno={aluno} item={item} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
