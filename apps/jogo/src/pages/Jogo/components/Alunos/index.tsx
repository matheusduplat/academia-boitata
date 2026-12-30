import {
  alternarNoGrupo, equiparMelhores, grupoAtual, melhoriasNaMochila, montarMelhorGrupo, MATERIAS, NOME_MATERIA, poderDeCombate, poderDoGrupo, prontoParaProva, SOBRE_MATERIA, TAMANHO_GRUPO, trocarNoGrupo, type Aluno, type Materia,
} from '@boitata/combate'
import { ArrowLeftRight, Plus, X, Zap } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { COR_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { useArrastar, type Alvo } from '@/utility/hooks/Jogo/useArrastar'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda, AjudaDoBotao } from '../Ajuda'
import { CartaAluno } from '../CartaAluno'
import { FichaAluno } from '../FichaAluno'

const GRADE = 'grid grid-cols-3 gap-3 sm:grid-cols-4'
const rolarAte = (el: HTMLElement | null) => el?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })

export function Alunos() {
  const { jogo, alunoAberto, aplicar, definir } = useJogo()
  const [filtro, setFiltro] = useState<Materia | null>(null)
  /** Aluno que espera a escolha de com quem trocar. */
  const [trocando, setTrocando] = useState<string | null>(null)
  const grupoRef = useRef<HTMLElement>(null)
  const reservaRef = useRef<HTMLElement>(null)
  const fichaRef = useRef<HTMLDivElement>(null)

  const grupo = grupoAtual(jogo)
  const noGrupo = (id: string) => jogo.grupo.includes(id)
  const achar = (id: string | null) => jogo.alunos.find((a) => a.id === id)
  const aluno = achar(alunoAberto) ?? grupo[0]!
  const reserva = jogo.alunos.filter((a) => !noGrupo(a.id)).sort((a, b) => poderDeCombate(b) - poderDeCombate(a))
  const materias = MATERIAS.filter((m) => reserva.some((a) => a.materia === m))
  const filtroAtivo = filtro && materias.includes(filtro) ? filtro : null
  const vagas = TAMANHO_GRUPO - grupo.length
  const melhor = montarMelhorGrupo(jogo)
  const faltam = (['runas', 'alquimia'] as const).filter((m) => !grupo.some((a) => a.materia === m))
  const emTroca = achar(trocando)

  useEffect(() => {
    if (!trocando) return
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setTrocando(null)
    addEventListener('keydown', tecla)
    return () => removeEventListener('keydown', tecla)
  }, [trocando])

  // Quem chega aqui por um aluno específico vai direto para a ficha dele.
  useEffect(() => { if (alunoAberto && innerWidth < 1024) rolarAte(fichaRef.current) }, [])

  const quando = jogo.expedicao?.fase === 'lutando' ? ' Vale a partir da próxima luta.' : ''

  const trocar = (a: string, b: string) => {
    setTrocando(null)
    if (noGrupo(a) && noGrupo(b)) return aplicar((e) => trocarNoGrupo(e, a, b))
    const [sai, entra] = noGrupo(a) ? [achar(a)!, achar(b)!] : [achar(b)!, achar(a)!]
    aplicar((e) => trocarNoGrupo(e, a, b))
    const depois = useJogo.getState().jogo.alunos.find((x) => x.id === entra.id)!
    const herdados = Object.values(depois.equipamentos).filter((i) => i && !Object.values(entra.equipamentos).some((j) => j?.id === i.id)).length
    definir({ alunoAberto: entra.id })
    toast.success(`${entra.nome} entrou no lugar de ${sai.nome}.`, { description: `${herdados ? `Recebeu ${herdados} ${herdados === 1 ? 'equipamento melhor' : 'equipamentos melhores'} na troca.` : ''}${quando}`.trim() || undefined })
  }
  const entrar = (a: Aluno) => { aplicar((e) => alternarNoGrupo(e, a.id)); definir({ alunoAberto: a.id }); toast.success(`${a.nome} entrou no grupo.`, { description: quando.trim() || undefined }) }
  const sair = (a: Aluno) => {
    if (grupo.length === 1) return void toast('O grupo precisa de pelo menos um aluno.')
    aplicar((e) => alternarNoGrupo(e, a.id))
    toast(`${a.nome} foi para a reserva.`, { description: quando.trim() || undefined })
  }

  const { arrastando, sobre, fantasma, pegar } = useArrastar((id, alvo: Alvo) => {
    setTrocando(null)
    if (alvo.tipo === 'aluno') {
      if (noGrupo(id) || noGrupo(alvo.id)) trocar(id, alvo.id)
    } else if (alvo.tipo === 'vaga' && !noGrupo(id)) entrar(achar(id)!)
    else if (alvo.tipo === 'reserva' && noGrupo(id)) sair(achar(id)!)
  })
  const arrastado = achar(arrastando)

  /** Quem está na mão, arrastado ou esperando a escolha. */
  const ativo = arrastado ?? emTroca
  const ehAlvo = (a: Aluno) => !!ativo && a.id !== ativo.id && noGrupo(ativo.id) !== noGrupo(a.id)
  const diferenca = (a: Aluno) => poderDoGrupo(grupoAtual(trocarNoGrupo(jogo, ativo!.id, a.id))) - poderDoGrupo(grupo)

  const pedirTroca = (a: Aluno) => {
    if (!noGrupo(a.id) && vagas > 0) return entrar(a)
    definir({ alunoAberto: a.id })
    setTrocando(a.id)
    rolarAte(noGrupo(a.id) ? reservaRef.current : grupoRef.current)
  }
  const abrir = (a: Aluno) => {
    if (emTroca && ehAlvo(a)) return trocar(emTroca.id, a.id)
    setTrocando(null)
    definir({ alunoAberto: a.id })
    if (innerWidth < 1024) rolarAte(fichaRef.current)
  }

  const carta = (a: Aluno) => (
    <CartaAluno aluno={a} aberto={!ativo && a.id === aluno.id} alvo={ehAlvo(a)} diferenca={ehAlvo(a) ? diferenca(a) : null} sobre={!!arrastado && sobre === a.id && a.id !== arrastando} apagado={a.id === arrastando || (!!emTroca && !ehAlvo(a) && a.id !== emTroca.id)}
      aoClicar={() => abrir(a)} pegar={pegar(a.id)} />
  )
  const pergunta = (naLista: 'grupo' | 'reserva') => emTroca && (naLista === 'grupo') !== noGrupo(emTroca.id) && (
    <div className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-[#ffe6a8] py-1.5 pr-1.5 pl-3 text-[#2b1a08]" role="status">
      <p className="font-semibold">{naLista === 'grupo' ? `Quem sai para ${emTroca.nome} entrar?` : `Quem entra no lugar de ${emTroca.nome}?`}</p>
      <button type="button" onClick={() => setTrocando(null)} className="flex h-10 shrink-0 items-center gap-1 rounded-lg px-3 font-semibold outline-none hover:bg-[#f3cf78] focus-visible:ring-3 focus-visible:ring-[#2b1a08]"><X className="size-4" aria-hidden /> Cancelar</button>
    </div>
  )

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-4">
        <section ref={grupoRef} className="moldura scroll-mt-3 p-4" aria-label="Grupo">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="font-heading text-xl"><Ajuda alvo="Grupo" titulo="Grupo" className="no-underline">{['Os quatro que descem para lutar.', 'Arraste um aluno para cima de outro para trocar os dois. No celular, segure um instante antes de arrastar.']}</Ajuda> <span className="text-muted-foreground">{grupo.length} de {TAMANHO_GRUPO}</span></h2>
            <p className="flex items-center gap-1 font-heading text-xl text-[#ffd98a] tabular-nums"><Zap className="size-5" role="img" aria-label="Poder do grupo" />{numero(poderDoGrupo(grupo))}</p>
          </div>
          {pergunta('grupo')}
          <ul className="grid grid-cols-4 gap-2 sm:gap-3">
            {grupo.map((a) => <li key={a.id} data-aluno={a.id} className="min-w-0">{carta(a)}</li>)}
            {Array.from({ length: vagas }, (_, i) => (
              <li key={i} data-vaga className={cn('grid min-h-36 place-items-center rounded-t-[2.2rem] rounded-b-lg border-2 border-dashed p-1 text-center text-xs text-muted-foreground', arrastado && !noGrupo(arrastado.id) && 'border-[#ffe08a] text-[#ffe08a]', sobre === 'vaga' && 'bg-[#ffe08a22]')}>
                <span><Plus className="mx-auto size-5" aria-hidden /> Vaga livre</span>
              </li>
            ))}
          </ul>
          {faltam.length > 0 && (
            <p className="mt-3 text-sm text-[#ffb45c]">{faltam.map((m, i) => <span key={m}>{i > 0 && ' e '}<Ajuda alvo={m === 'runas' ? 'Sem ninguém na defesa' : 'Sem ninguém na cura'} titulo={`Falta alguém de ${NOME_MATERIA[m]}`} cor={COR_MATERIA[m]}>{SOBRE_MATERIA[m]}</Ajuda></span>)}</p>
          )}
          {(melhor !== jogo || melhoriasNaMochila(jogo) > 0) && !emTroca && (
            <div className="mt-3 flex flex-wrap gap-2">
              {melhor !== jogo && <AjudaDoBotao titulo="Montar o melhor grupo" botao={<Button className="h-11 flex-1 basis-44" onClick={() => { aplicar(montarMelhorGrupo); toast.success('Grupo montado.', { description: quando.trim() || undefined }) }}>Montar o melhor grupo</Button>}>Escolhe alguém para defender, alguém para curar e os mais fortes que sobrarem.</AjudaDoBotao>}
              {melhoriasNaMochila(jogo) > 0 && <Button variant="secondary" className="h-11 flex-1 basis-44" onClick={() => aplicar((e) => equiparMelhores(e))}>Equipar os melhores itens</Button>}
            </div>
          )}
        </section>

        {(reserva.length > 0 || arrastado) && (
          <section ref={reservaRef} data-reserva className={cn('moldura scroll-mt-3 p-4', sobre === 'reserva' && arrastado && noGrupo(arrastado.id) && 'bg-[#1d434b]')} aria-label="Reserva">
            <h2 className="mb-3 font-heading text-xl">Reserva <span className="text-muted-foreground">{reserva.length}</span></h2>
            {pergunta('reserva')}
            {reserva.length > 4 && materias.length > 1 && (
              <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filtrar por matéria">
                {[null, ...materias].map((m) => <Button key={m ?? 'todas'} variant={filtroAtivo === m ? 'default' : 'secondary'} className="h-10 px-3" aria-pressed={filtroAtivo === m} onClick={() => setFiltro(m)}>{m ? NOME_MATERIA[m] : 'Todos'}</Button>)}
              </div>
            )}
            <ul className={GRADE}>
              {reserva.filter((a) => !filtroAtivo || a.materia === filtroAtivo).map((a) => (
                <li key={a.id} data-aluno={a.id} className="flex min-w-0 flex-col gap-1.5">
                  {carta(a)}
                  {!emTroca && <Button variant="secondary" className="h-10 w-full px-1" aria-label={vagas > 0 ? `Colocar ${a.nome} no grupo` : `Trocar ${a.nome} com alguém do grupo`} onClick={() => pedirTroca(a)}>{vagas > 0 ? <><Plus aria-hidden /> Colocar</> : <><ArrowLeftRight aria-hidden /> Trocar</>}</Button>}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div ref={fichaRef} className="min-w-0 scroll-mt-3">
        <FichaAluno key={aluno.id} aluno={aluno}
          acoes={reserva.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <Button variant={prontoParaProva(aluno) ? 'secondary' : 'default'} className="h-11 flex-1 basis-44 text-base" onClick={() => pedirTroca(aluno)}>
                {!noGrupo(aluno.id) && vagas > 0 ? <><Plus aria-hidden /> Colocar no grupo</> : <><ArrowLeftRight aria-hidden /> {noGrupo(aluno.id) ? 'Trocar por alguém da reserva' : 'Trocar com alguém do grupo'}</>}
              </Button>
              {noGrupo(aluno.id) && grupo.length > 1 && <Button variant="ghost" className="h-11" onClick={() => sair(aluno)}>Tirar do grupo</Button>}
            </div>
          )} />
      </div>

      {arrastado && <div ref={fantasma} className="pointer-events-none fixed top-0 left-0 z-50 w-28 opacity-95 drop-shadow-[0_10px_16px_#000a]"><CartaAluno aluno={arrastado} /></div>}
    </div>
  )
}
