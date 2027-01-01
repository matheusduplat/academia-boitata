import {
  ATRIBUTOS, CHANCE_EXTRA, CHANCE_RARIDADE, desfazerVenda, equipar, equiparMelhores, ganhoAoEquipar, melhoriasNaMochila, NOME_ATRIBUTO, NOME_RARIDADE, NOME_RUNA, NOME_TIPO, pontuar, precoDe, RUNAS, SOBRE_RUNA, travarItem, vender, TIPOS_ITEM, type Item, type TipoItem,
} from '@boitata/combate'
import { Lock, LockOpen } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { avisar } from '@/utility/avisos'
import { COR_ELEMENTO, COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { soar } from '@/utility/som'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Abas } from '../Abas'
import { Ajuda } from '../Ajuda'
import { ArteItem, cartaoDaRaridade, PoderLendario } from '../ArteItem'
import { ItensEmUso } from '../ItensEmUso'
import { Moeda } from '../Moeda'
import { PedraRuna } from '../Runa/Pedra'

const PLURAL: Record<TipoItem, string> = { cajado: 'Cajados', manto: 'Mantos', amuleto: 'Amuletos' }
/** Quantos itens aparecem de cada vez; centenas de uma vez deixam a tela lenta. */
const POR_VEZ = 60

export function Mochila() {
  const { jogo } = useJogo()
  // Abre onde há o que fazer: itens melhores guardados ou, sem eles, o que já está em uso.
  const [aba, setAba] = useState<'uso' | 'guardados'>(() => (melhoriasNaMochila(jogo) > 0 ? 'guardados' : 'uso'))
  return (
    <Abas rotulo="Partes da mochila" atual={aba} aoMudar={setAba} abas={[
      { id: 'uso', nome: 'Em uso', conteudo: <ItensEmUso /> },
      { id: 'guardados', nome: `Guardados ${jogo.itens.length}`, conteudo: <Guardados /> },
    ]} />
  )
}

function Guardados() {
  const { jogo, aplicar } = useJogo()
  const [filtro, setFiltro] = useState<TipoItem | null>(null)
  const [quantos, setQuantos] = useState(POR_VEZ)
  const ganhos = (item: Item) => jogo.alunos.map((a) => ({ a, ganho: ganhoAoEquipar(a, item) })).sort((x, y) => y.ganho - x.ganho)
  const melhorias = melhoriasNaMochila(jogo)
  const itens = [...jogo.itens].filter((i) => !filtro || i.tipo === filtro).sort((a, b) => pontuar(b.bonus) - pontuar(a.bonus))
  const fracos = itens.filter((i) => !i.travado && ganhos(i)[0]!.ganho <= 0)

  const vendidos = (lista: Item[]) => {
    const total = lista.reduce((s, i) => s + precoDe(i), 0)
    soar('ouro')
    aplicar((e) => vender(e, lista.map((i) => i.id)))
    avisar(lista.length === 1 ? `${lista[0]!.nome}: vendido por ${numero(total)}.` : `${lista.length} itens vendidos por ${numero(total)}.`, {
      duration: 8000, icone: 'ouro',
      action: { label: 'Desfazer', onClick: () => {
        const antes = useJogo.getState().jogo
        aplicar((e) => desfazerVenda(e, lista))
        if (useJogo.getState().jogo === antes) avisar('Não deu para desfazer: o ouro da venda já foi gasto.')
      } },
    })
  }

  return (
    <div className="moldura flex flex-col gap-4 p-4">
      <ul className="grid grid-cols-5 gap-1 rounded-xl bg-muted px-1 py-2.5" aria-label="Runas guardadas">
        {RUNAS.map((r) => (
          <li key={r} className="text-center text-sm">
            <Ajuda alvo={<span className="flex flex-col items-center gap-0.5"><span className="flex items-center gap-1 text-base font-bold tabular-nums"><PedraRuna runa={r} className="size-9" enfeite /> {jogo.runas[r]}</span><span style={{ color: COR_ELEMENTO[r] }}>{NOME_RUNA[r]}</span></span>} titulo={`Runa de ${NOME_RUNA[r]}`} cor={COR_ELEMENTO[r]} className="no-underline">{[SOBRE_RUNA[r], 'Encaixe na ficha de alguém.']}</Ajuda>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo">
        {[null, ...TIPOS_ITEM].map((t) => (
          <Button key={t ?? 'todos'} variant={filtro === t ? 'default' : 'secondary'} className="h-10 px-3" aria-pressed={filtro === t} onClick={() => { setFiltro(t); setQuantos(POR_VEZ) }}>
            {t ? PLURAL[t] : 'Tudo'} {jogo.itens.filter((i) => !t || i.tipo === t).length}
          </Button>
        ))}
      </div>
      {(melhorias > 0 || fracos.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {melhorias > 0 && <Button className="h-11 flex-1 basis-60 text-base" onClick={() => aplicar((e) => equiparMelhores(e))}>Equipar os melhores no grupo</Button>}
          {fracos.length > 0 && (
            <Button variant="secondary" className="h-11 flex-1 basis-60" onClick={() => vendidos(fracos)}>
              Vender {fracos.length} que ninguém usaria <Moeda className="size-4.5" /> {numero(fracos.reduce((s, i) => s + precoDe(i), 0))}
            </Button>
          )}
        </div>
      )}
      <p className="text-sm"><Ajuda alvo="Raridade dos itens" titulo="Raridade dos itens">{['Quanto mais raro, mais forte. A chance é a mesma em todos os andares.', ...(Object.keys(NOME_RARIDADE) as (keyof typeof NOME_RARIDADE)[]).map((r) => `${NOME_RARIDADE[r]}: ${CHANCE_RARIDADE[r].toLocaleString('pt-BR')}% (${r === 'lendario' ? 'sempre com 2 atributos extras' : `atributo extra em ${CHANCE_EXTRA[r]}%`})`), 'O lendário tem um poder só dele e já vem travado.', 'Cada item tem seu jeito: o Cajado de Jacarandá dá mais poder mágico, e o Torto, mais crítico. Alguns trazem um atributo a mais.']}</Ajuda></p>
      {itens.length === 0 && <p className="rounded-xl bg-muted p-4 text-muted-foreground">{filtro ? `Nenhum item em ${PLURAL[filtro]}.` : 'Nada guardado. Cajados, mantos e amuletos aparecem conforme o grupo desce.'}</p>}
      <ul className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3">
        {itens.slice(0, quantos).map((item) => {
          const [melhor, ...outros] = ganhos(item)
          const serve = melhor!.ganho > 0
          return (
            <li key={item.id} className="flex flex-col gap-2.5 rounded-xl border-2 bg-muted p-3" style={cartaoDaRaridade(item.raridade)}>
              <div className="flex items-start gap-3">
                <ArteItem item={item} className="size-16" />
                <div className="min-w-0 flex-1">
                  <strong className="leading-tight" style={{ color: COR_RARIDADE[item.raridade] }}>{item.nome}{!!item.melhoria && ` +${item.melhoria}`}</strong>
                  <p className="text-sm text-muted-foreground">{NOME_TIPO[item.tipo]} {NOME_RARIDADE[item.raridade].toLowerCase()}, nv. {item.nivel}</p>
                  <p className="text-sm">{ATRIBUTOS.filter((a) => item.bonus[a]).map((a) => `${NOME_ATRIBUTO[a]} +${numero(item.bonus[a]!)}`).join(', ')}</p>
                  <PoderLendario item={item} className="mt-1 text-sm" />
                </div>
                <button type="button" aria-pressed={!!item.travado} aria-label={item.travado ? `Destravar ${item.nome}` : `Travar ${item.nome} para não vender`} title={item.travado ? 'Travado: não pode ser vendido' : 'Travar para não vender'} onClick={() => aplicar((e) => travarItem(e, item.id))}
                  className={cn('grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring', item.travado ? 'text-[#ffd98a]' : 'text-muted-foreground')}>
                  {item.travado ? <Lock className="size-5" aria-hidden /> : <LockOpen className="size-5" aria-hidden />}
                </button>
              </div>
              <div className="flex gap-2">
                {serve ? <Button className="h-auto min-h-10 min-w-0 flex-1 px-2 py-1 leading-tight whitespace-normal" onClick={() => aplicar((e) => equipar(e, melhor!.a.id, item.id))}>Dar para {melhor!.a.nome}</Button>
                  : <p className="flex flex-1 items-center text-sm text-muted-foreground">Todos já têm melhor.</p>}
                <Button variant="secondary" className="h-10 px-3" disabled={item.travado} aria-label={`Vender ${item.nome} por ${precoDe(item)} de ouro`} onClick={() => vendidos([item])}>Vender <Moeda className="size-4.5" /> {numero(precoDe(item))}</Button>
              </div>
              <details className="text-sm">
                <summary className="cursor-pointer text-muted-foreground">{serve ? <>{melhor!.a.nome} ganha <strong className="text-[#a9f57e]">{numero(melhor!.ganho)} de poder</strong>. Ver outros</> : 'Dar mesmo assim'}</summary>
                <div className="mt-2 flex flex-wrap gap-2">{(serve ? outros : [melhor!, ...outros]).map(({ a, ganho }) => (
                  <Button key={a.id} variant="secondary" className="h-10" onClick={() => aplicar((e) => equipar(e, a.id, item.id))}>{a.nome} <span className={ganho > 0 ? 'text-[#a9f57e]' : ganho < 0 ? 'text-[#ffb0b8]' : ''}>{ganho > 0 ? '+' : ''}{numero(ganho)}</span></Button>
                ))}</div>
              </details>
            </li>
          )
        })}
      </ul>
      {itens.length > quantos && <Button variant="secondary" className="h-11" onClick={() => setQuantos(quantos + POR_VEZ)}>Mostrar mais</Button>}
    </div>
  )
}
