import { cargoDe, equiparMelhores, explicarFeitico, feiticoDasRunas, grupoAtual, melhoriasNaMochila, NIVEL_MAXIMO, NOME_MATERIA, poderDeCombate, poderDoGrupo, SOBRE_MATERIA, TAMANHO_GRUPO, xpParaSubir } from '@boitata/combate'
import { Plus, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { COR_ELEMENTO, COR_MATERIA, COR_TEXTO_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { useVidas } from '@/utility/hooks/Jogo/useVidas'
import { Ajuda, AjudaDoBotao } from '../Ajuda'
import { Retrato } from '../Retrato'

export function PainelDoGrupo() {
  const { jogo, aplicar, definir } = useJogo()
  const { vidas } = useVidas()
  const grupo = grupoAtual(jogo)
  const melhorias = melhoriasNaMochila(jogo)
  const temReserva = jogo.alunos.some((a) => !a.heroi && !jogo.grupo.includes(a.id))

  return (
    <section className="moldura p-4" aria-label="Grupo">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Zap className="size-5 text-[#ffd98a]" aria-hidden /> <Ajuda alvo="Poder do grupo" titulo="Poder do grupo">{['Soma dos atributos e equipamentos de quem está lutando.', 'É uma soma, e não conta fraquezas nem runas. Para saber se dá para vencer, veja a cor do andar no mapa.']}</Ajuda> <strong className="font-heading text-2xl font-normal text-[#ffd98a] tabular-nums">{numero(poderDoGrupo(grupo))}</strong>
        </h2>
        {melhorias > 0 && <Button className="h-10 px-4" onClick={() => aplicar((e) => equiparMelhores(e))}>Equipar os melhores itens</Button>}
      </div>
      <ul className="grid grid-cols-4 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
        {grupo.map((a) => {
          const vida = vidas[a.id] ?? 1
          const magia = feiticoDasRunas(a.runas)
          return (
            <li key={a.id}>
              <AjudaDoBotao lado="bottom" titulo={`${a.nome}, ${NOME_MATERIA[a.materia]}`} cor={COR_MATERIA[a.materia]} botao={<button type="button" onClick={() => definir({ aba: 'alunos', alunoAberto: a.id })} style={{ borderColor: COR_MATERIA[a.materia] }}
                className="flex h-full w-full items-stretch overflow-hidden rounded-xl border-2 bg-muted text-left outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring max-sm:flex-col">
                <span className="relative block shrink-0 sm:w-24">
                  <Retrato aluno={a} className={`w-full max-sm:aspect-square sm:h-full ${vida <= 0 ? 'grayscale' : ''}`} />
                  {a.heroi && <span className="block bg-[#ffd98a] sm:absolute sm:inset-x-0 sm:bottom-0 sm:py-0.5 text-center text-[11px] leading-4 font-bold text-[#2b1a08] sm:text-xs">{cargoDe(a)}</span>}
                </span>
                <span className="flex min-w-0 flex-1 flex-col justify-between gap-1.5 px-1 py-1.5 sm:p-2.5">
                  <span className="flex justify-between gap-x-2 max-sm:flex-col max-sm:text-xs max-sm:leading-tight sm:items-baseline">
                    <strong className="line-clamp-2 sm:leading-tight">{a.nome}</strong>
                    <span className="shrink-0 text-xs text-muted-foreground sm:text-sm">nv. {a.nivel}</span>
                  </span>
                  <span className="flex justify-between gap-2 text-sm max-sm:hidden"><span style={{ color: COR_TEXTO_MATERIA[a.materia] }}>{NOME_MATERIA[a.materia]}</span><span className="font-semibold tabular-nums">{numero(poderDeCombate(a))}</span></span>
                  <span className="flex flex-col gap-1" aria-label={`Vida ${Math.round(vida * 100)}%`}>
                    <span className="h-2.5 overflow-hidden rounded-full bg-[#0a1d22]"><span className="block h-full rounded-full transition-[width] duration-200" style={{ width: `${vida * 100}%`, background: vida < 0.35 ? '#ffd35c' : '#8fe07a' }} /></span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-[#0a1d22]"><span className="block h-full rounded-full bg-[#5cbcff]" style={{ width: `${a.nivel >= NIVEL_MAXIMO ? 100 : (a.xp / xpParaSubir(a.nivel)) * 100}%` }} /></span>
                  </span>
                </span>
              </button>}>{[SOBRE_MATERIA[a.materia], magia && <><strong style={{ color: COR_ELEMENTO[magia.feitico.elemento] }}>{magia.feitico.nome}:</strong> {explicarFeitico(magia.feitico, a, magia.reforco).join(' ')}</>, <span className="text-muted-foreground">Verde é a vida; azul, a experiência. Clique para ver a ficha.</span>]}</AjudaDoBotao>
            </li>
          )
        })}
        {grupo.length < TAMANHO_GRUPO && (
          <li>
            <button type="button" onClick={() => definir({ aba: temReserva ? 'alunos' : 'escola', abaDaEscola: 'matricula' })}
              className="flex h-full min-h-24 w-full flex-col items-center justify-center gap-1 p-1 text-center sm:text-sm rounded-xl border-2 border-dashed border-border text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">
              <Plus className="size-6" aria-hidden /> {temReserva ? 'Escolher da reserva' : 'Matricular aluno'}
            </button>
          </li>
        )}
      </ul>
    </section>
  )
}
