import {
  ATRIBUTOS, equipar, equiparMelhores, ganhoAoEquipar, melhoriasNaMochila, NOME_ATRIBUTO, NOME_RARIDADE, NOME_RUNA, NOME_TIPO, pontuar, precoDe, RUNAS, SOBRE_RUNA, vender, TIPOS_ITEM, type Aluno, type Item, type TipoItem,
} from '@boitata/combate'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { COR_ELEMENTO, COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'
import { ArteItem } from '../ArteItem'
import { IconeRuna } from '../Runa'

const PLURAL: Record<TipoItem, string> = { cajado: 'Cajados', manto: 'Mantos', amuleto: 'Amuletos' }

export function Mochila() {
  const { jogo, aplicar } = useJogo()
  const ganhos = (item: Item) => jogo.alunos.map((a) => ({ a, ganho: ganhoAoEquipar(a, item) })).sort((x, y) => y.ganho - x.ganho)
  const melhorias = melhoriasNaMochila(jogo)
  const [filtro, setFiltro] = useState<TipoItem | null>(null)
  const itens = [...jogo.itens].filter((i) => !filtro || i.tipo === filtro).sort((a, b) => pontuar(b.bonus) - pontuar(a.bonus))
  const fracos = itens.filter((i) => ganhos(i)[0]!.ganho <= 0)

  const botao = (item: Item) => ({ a, ganho }: { a: Aluno; ganho: number }) => (
    <Button key={a.id} variant="secondary" className="h-10" onClick={() => aplicar((e) => equipar(e, a.id, item.id))}>
      {a.nome} <span className={ganho > 0 ? 'text-[#a9f57e]' : 'text-destructive'}>{ganho > 0 ? '+' : ''}{ganho}</span>
    </Button>
  )

  return (
    <div className="moldura flex flex-col gap-4 p-4">
      <ul className="flex justify-between gap-3 rounded-xl bg-muted px-4 py-3" aria-label="Runas guardadas">
        {RUNAS.map((r) => <li key={r} className="flex items-center gap-1.5 font-semibold tabular-nums" ><Ajuda alvo={<span className="flex items-center gap-1.5"><IconeRuna runa={r} /> {jogo.runas[r]}</span>} titulo={`Runa de ${NOME_RUNA[r]}`} cor={COR_ELEMENTO[r]} className="no-underline">{[SOBRE_RUNA[r], 'Encaixe na ficha de um aluno.']}</Ajuda></li>)}
      </ul>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo">
        {[null, ...TIPOS_ITEM].map((t) => (
          <Button key={t ?? 'todos'} variant={filtro === t ? 'default' : 'secondary'} className="h-10 px-3" aria-pressed={filtro === t} onClick={() => setFiltro(t)}>
            {t ? PLURAL[t] : 'Tudo'} {jogo.itens.filter((i) => !t || i.tipo === t).length}
          </Button>
        ))}
      </div>
      {melhorias > 0 && (
        <Button className="h-11 text-base" onClick={() => aplicar((e) => equiparMelhores(e))}>Equipar os melhores no grupo</Button>
      )}
      {fracos.length > 0 && (
        <Button variant="secondary" className="h-10" onClick={() => aplicar((e) => vender(e, fracos.map((i) => i.id)))}>
          Vender {fracos.length} {fracos.length === 1 ? 'item fraco' : 'itens fracos'}, por {numero(fracos.reduce((s, i) => s + precoDe(i), 0))} de ouro
        </Button>
      )}
      {itens.length === 0 && !filtro && <p className="rounded-xl bg-muted p-4 text-muted-foreground">Nada guardado. Cajados, mantos e amuletos aparecem conforme o grupo desce.</p>}
      <ul className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
        {itens.map((item) => (
          <li key={item.id} className="rounded-xl border-2 bg-muted p-4" style={{ borderColor: `${COR_RARIDADE[item.raridade]}80` }}>
            <div className="flex items-center gap-3">
              <ArteItem item={item} className="size-16" />
              <div className="min-w-0">
                <strong className="leading-tight" style={{ color: COR_RARIDADE[item.raridade] }}>{item.nome}{!!item.melhoria && ` +${item.melhoria}`}</strong>
                <p className="text-sm text-muted-foreground">{NOME_TIPO[item.tipo]} {NOME_RARIDADE[item.raridade].toLowerCase()}, nv. {item.nivel}</p>
              </div>
            </div>
            <p className="mt-2 text-sm">{ATRIBUTOS.filter((a) => item.bonus[a]).map((a) => `${NOME_ATRIBUTO[a]} +${item.bonus[a]!.toLocaleString('pt-BR')}`).join(', ')}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ganhos(item).filter((x) => x.ganho > 0).map(botao(item))}
              <Button variant="ghost" className="h-10" onClick={() => aplicar((e) => vender(e, [item.id]))}>Vender, {precoDe(item)}</Button>
            </div>
            {ganhos(item).some((x) => x.ganho <= 0) && <details className="mt-2 text-sm">
              <summary className="cursor-pointer py-1 text-muted-foreground">Equipar em outro aluno</summary>
              <div className="mt-2 flex flex-wrap gap-2">{ganhos(item).filter((x) => x.ganho <= 0).map(botao(item))}</div>
            </details>}
          </li>
        ))}
      </ul>
    </div>
  )
}
