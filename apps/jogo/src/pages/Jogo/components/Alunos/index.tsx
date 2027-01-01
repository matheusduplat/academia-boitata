import {
  alternarNoGrupo, equiparMelhores, faltaNaTroca, faltaSemEle, grupoAtual, melhoriasNaMochila, montarMelhorGrupo, MATERIAS, NOME_MATERIA, poderDeCombate, poderDoGrupo, prontoParaProva, SOBRE_MATERIA, TAMANHO_GRUPO, trocarNoGrupo, type Aluno, type ErroDoGrupo, type Materia,
} from '@boitata/combate'
import { ArrowLeftRight, Plus, X, Zap } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { menosAnimacao } from '@/utility/animacao'
import { avisar } from '@/utility/avisos'
import { COR_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { useArrastar, type Alvo } from '@/utility/hooks/Jogo/useArrastar'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda, AjudaDoBotao } from '../Ajuda'
import { CartaAluno } from '../CartaAluno'
import { FichaAluno } from '../FichaAluno'

const GRADE = 'grid grid-cols-3 gap-3 sm:grid-cols-4'
const contar = (l: Aluno[]) => {
  const p = l.filter((a) => a.heroi).length
  return `${p} ${p === 1 ? 'professor' : 'professores'} e ${l.length - p} ${l.length - p === 1 ? 'aluno' : 'alunos'}`
}
const rolarAte = (el: HTMLElement | null) => el?.scrollIntoView({ behavior: menosAnimacao() ? 'auto' : 'smooth', block: 'start' })

export function Alunos() {
  const { jogo, alunoAberto, aplicar, definir } = useJogo()
  const [filtro, setFiltro] = useState<Materia | null>(null)
  /** Quem espera a escolha de com quem trocar. */
  const [trocando, setTrocando] = useState<string | null>(null)
  /** Para onde o foco volta quando a troca termina: quem usa o teclado não pode ficar perdido. */
  const voltarPara = useRef<string | null>(null)
  const telaRef = useRef<HTMLDivElement>(null)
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
  const professor = grupo.find((a) => a.heroi)!
  // Luta várias vezes para comparar: só refaz quando muda algo que conta.
  const daParaMelhorar = useMemo(() => montarMelhorGrupo(jogo) !== jogo, [jogo.alunos, jogo.grupo, jogo.maiorAndar, jogo.construcoes])
  const faltam = (['runas', 'alquimia'] as const).filter((m) => !grupo.some((a) => a.materia === m))
  const emTroca = achar(trocando)

  useEffect(() => {
    if (!trocando) return
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setTrocando(null)
    addEventListener('keydown', tecla)
    return () => removeEventListener('keydown', tecla)
  }, [trocando])

  useEffect(() => {
    const alvo = trocando ? '[data-alvo]' : voltarPara.current
    if (!alvo) return
    // A tela já rola sozinha até a lista certa.
    telaRef.current?.querySelector<HTMLElement>(alvo)?.focus({ preventScroll: !!trocando })
    if (!trocando) voltarPara.current = null
  }, [trocando])

  // Quem chega aqui por um aluno específico vai direto para a ficha dele.
  useEffect(() => { if (alunoAberto && innerWidth < 1024) rolarAte(fichaRef.current) }, [])

  const quando = jogo.expedicao?.fase === 'lutando' ? ' Vale a partir da próxima luta.' : ''

  /** Por que esta pessoa não pode sair do grupo. */
  const recusar = (falta: ErroDoGrupo, quem: Aluno) => void avisar(falta === 'demais' ? `Só um professor luta por vez: para outro entrar, troque com ${professor.nome}.` : `Todo grupo precisa de um ${falta}: para tirar ${quem.nome}, coloque outro no lugar.`)
  /** A troca entre o grupo e a reserva que quebraria a regra explica o motivo e não acontece. */
  const recusou = (a: string, b: string) => {
    const falta = noGrupo(a) !== noGrupo(b) && faltaNaTroca(jogo, a, b)
    if (falta) recusar(falta, achar(noGrupo(a) ? a : b)!)
    return !!falta
  }

  const trocar = (a: string, b: string) => {
    if (recusou(a, b)) return
    if (trocando) voltarPara.current = `[data-aluno="${noGrupo(a) ? b : a}"] button`
    setTrocando(null)
    if (noGrupo(a) && noGrupo(b)) return aplicar((e) => trocarNoGrupo(e, a, b))
    const [sai, entra] = noGrupo(a) ? [achar(a)!, achar(b)!] : [achar(b)!, achar(a)!]
    aplicar((e) => trocarNoGrupo(e, a, b))
    const depois = useJogo.getState().jogo.alunos.find((x) => x.id === entra.id)!
    const herdados = Object.values(depois.equipamentos).filter((i) => i && !Object.values(entra.equipamentos).some((j) => j?.id === i.id)).length
    definir({ alunoAberto: entra.id })
    avisar.certo(`${entra.nome} entrou no lugar de ${sai.nome}.`, { description: `${herdados ? `Recebeu ${herdados} ${herdados === 1 ? 'equipamento melhor' : 'equipamentos melhores'} na troca.` : ''}${quando}`.trim() || undefined })
  }
  const montar = () => {
    aplicar(montarMelhorGrupo)
    const { jogo: agora } = useJogo.getState()
    const caiu = poderDoGrupo(grupoAtual(agora)) < poderDoGrupo(grupo) ? 'O poder caiu, mas este grupo se sai melhor no próximo andar.' : ''
    avisar.certo('Grupo montado.', { description: `${caiu}${quando}`.trim() || undefined })
  }
  const entrar = (a: Aluno) => {
    // Só há lugar para um professor: o que chega troca com o de agora.
    if (a.heroi) return trocar(professor.id, a.id)
    aplicar((e) => alternarNoGrupo(e, a.id)); definir({ alunoAberto: a.id }); avisar.certo(`${a.nome} entrou no grupo.`, { description: quando.trim() || undefined })
  }
  const sair = (a: Aluno) => {
    const falta = faltaSemEle(jogo, a.id)
    if (falta) return recusar(falta, a)
    aplicar((e) => alternarNoGrupo(e, a.id))
    avisar(`${a.nome} foi para a reserva.`, { description: quando.trim() || undefined })
  }

  const { arrastando, sobre, fantasma, pegar } = useArrastar((id, alvo: Alvo) => {
    voltarPara.current = null
    setTrocando(null)
    if (alvo.tipo === 'aluno') {
      if (noGrupo(id) || noGrupo(alvo.id)) trocar(id, alvo.id)
    } else if (alvo.tipo === 'vaga' && !noGrupo(id)) entrar(achar(id)!)
    else if (alvo.tipo === 'reserva' && noGrupo(id)) sair(achar(id)!)
  })
  const arrastado = achar(arrastando)

  /** Quem está na mão, arrastado ou esperando a escolha. */
  const ativo = arrastado ?? emTroca
  const doOutroLado = (a: Aluno) => !!ativo && noGrupo(ativo.id) !== noGrupo(a.id)
  const ehAlvo = (a: Aluno) => doOutroLado(a) && !faltaNaTroca(jogo, ativo!.id, a.id)
  const diferenca = (a: Aluno) => poderDoGrupo(grupoAtual(trocarNoGrupo(jogo, ativo!.id, a.id))) - poderDoGrupo(grupo)

  const pedirTroca = (a: Aluno, botao: string) => {
    if (!noGrupo(a.id) && (a.heroi || vagas > 0)) return entrar(a)
    definir({ alunoAberto: a.id })
    // O último professor só troca com outro; sem ninguém para entrar, não adianta abrir a escolha.
    const falta = noGrupo(a.id) && faltaSemEle(jogo, a.id)
    if (falta && !reserva.some((b) => !faltaNaTroca(jogo, a.id, b.id))) return recusar(falta, a)
    setFiltro(null)
    voltarPara.current = botao
    setTrocando(a.id)
    rolarAte(noGrupo(a.id) ? reservaRef.current : grupoRef.current)
  }
  const abrir = (a: Aluno) => {
    if (emTroca && doOutroLado(a)) return trocar(emTroca.id, a.id)
    voltarPara.current = null
    setTrocando(null)
    definir({ alunoAberto: a.id })
    if (innerWidth < 1024) rolarAte(fichaRef.current)
  }

  const carta = (a: Aluno) => (
    <CartaAluno aluno={a} aberto={!ativo && a.id === aluno.id} alvo={ehAlvo(a)} diferenca={ehAlvo(a) ? diferenca(a) : null} sobre={!!arrastado && sobre === a.id && a.id !== arrastando && (ehAlvo(a) || (noGrupo(a.id) && noGrupo(arrastado.id)))}
      apagado={a.id === arrastando || (!!emTroca && !ehAlvo(a) && a.id !== emTroca.id) || (!!arrastado && doOutroLado(a) && !ehAlvo(a))}
      aoClicar={() => abrir(a)} pegar={pegar(a.id)} />
  )
  const preso = emTroca && (noGrupo(emTroca.id) ? emTroca : grupo.find((a) => !ehAlvo(a)))
  const oQuePrende = preso && faltaSemEle(jogo, preso.id)
  const dicaDaTroca = !oQuePrende ? preso === emTroca && reserva.some((a) => a.heroi) && 'Só alunos: o grupo já tem professor.' : oQuePrende && (preso === emTroca ? `Precisa ser outro ${oQuePrende}: todo grupo tem ${oQuePrende === 'professor' ? 'um' : 'pelo menos um'}.` : `${preso.nome} fica: todo grupo precisa de um ${oQuePrende}.`)
  const pergunta = (naLista: 'grupo' | 'reserva') => emTroca && (naLista === 'grupo') !== noGrupo(emTroca.id) && (
    <div className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-[#ffe6a8] py-1.5 pr-1.5 pl-3 text-[#2b1a08]" role="status">
      <p className="font-semibold">{naLista === 'grupo' ? `Quem sai para ${emTroca.nome} entrar?` : `Quem entra no lugar de ${emTroca.nome}?`}{dicaDaTroca && <span className="block text-sm font-medium">{dicaDaTroca}</span>}</p>
      <button type="button" onClick={() => setTrocando(null)} className="flex h-10 shrink-0 items-center gap-1 rounded-lg px-3 font-semibold outline-none hover:bg-[#f3cf78] focus-visible:ring-3 focus-visible:ring-[#2b1a08]"><X className="size-4" aria-hidden /> Cancelar</button>
    </div>
  )

  return (
    <div ref={telaRef} className="grid items-start gap-4 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-4">
        <section ref={grupoRef} className="moldura scroll-mt-3 p-4" aria-label="Grupo">
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="font-heading text-xl"><Ajuda alvo="Grupo" titulo="Grupo" className="no-underline">{['Até quatro descem para lutar, sempre com um professor. Os outros lugares são dos alunos.', 'Arraste uma pessoa para cima de outra para trocar as duas. No celular, segure um instante antes de arrastar.']}</Ajuda> <span className="text-muted-foreground">{grupo.length} de {TAMANHO_GRUPO}</span></h2>
            <p className="flex items-center gap-1 font-heading text-xl text-[#ffd98a] tabular-nums"><Zap className="size-5" role="img" aria-label="Poder do grupo" />{numero(poderDoGrupo(grupo))}</p>
          </div>
          <p className="-mt-2 mb-3 text-sm text-muted-foreground">{contar(grupo)}</p>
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
          {(daParaMelhorar || melhoriasNaMochila(jogo) > 0) && !emTroca && (
            <div className="mt-3 flex flex-wrap gap-2">
              {daParaMelhorar && <AjudaDoBotao titulo="Montar o melhor grupo" botao={<Button className="h-11 flex-1 basis-44" onClick={montar}>Montar o melhor grupo</Button>}>{'Testa os mais fortes, com e sem alguém para defender e para curar, e fica com quem vence mais no próximo andar. Sempre com um professor.'}</AjudaDoBotao>}
              {melhoriasNaMochila(jogo) > 0 && <Button variant="secondary" className="h-11 flex-1 basis-44" onClick={() => aplicar((e) => equiparMelhores(e))}>Equipar os melhores itens</Button>}
            </div>
          )}
        </section>

        {(reserva.length > 0 || arrastado) && (
          <section ref={reservaRef} data-reserva className={cn('moldura scroll-mt-3 p-4', sobre === 'reserva' && arrastado && noGrupo(arrastado.id) && !faltaSemEle(jogo, arrastado.id) && 'bg-[#1d434b]')} aria-label="Reserva">
            <h2 className="font-heading text-xl">Reserva <span className="text-muted-foreground">{reserva.length}</span></h2>
            <p className="mb-3 text-sm text-muted-foreground">Quem espera aqui ganha metade da experiência do grupo.</p>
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
                  {!emTroca && <Button variant="secondary" data-trocar={a.id} className="h-10 w-full px-1" aria-label={a.heroi ? `Trocar ${professor.nome} por ${a.nome}` : vagas > 0 ? `Colocar ${a.nome} no grupo` : `Trocar ${a.nome} com alguém do grupo`} onClick={() => pedirTroca(a, `[data-trocar="${a.id}"]`)}>{vagas > 0 && !a.heroi ? <><Plus aria-hidden /> Colocar</> : <><ArrowLeftRight aria-hidden /> Trocar</>}</Button>}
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
              <Button data-trocar="ficha" variant={prontoParaProva(aluno) ? 'secondary' : 'default'} className="h-11 flex-1 basis-40 text-base" onClick={() => pedirTroca(aluno, '[data-trocar="ficha"]')}>
                {!noGrupo(aluno.id) && !aluno.heroi && vagas > 0 ? <><Plus aria-hidden /> Colocar no grupo</> : <><ArrowLeftRight aria-hidden /> {noGrupo(aluno.id) ? 'Trocar pela reserva' : 'Colocar no grupo'}</>}
              </Button>
              {noGrupo(aluno.id) && grupo.length > 1 && <Button variant="ghost" className="h-11" onClick={() => sair(aluno)}>Tirar</Button>}
            </div>
          )} />
      </div>

      {arrastado && <div ref={fantasma} className="pointer-events-none fixed top-0 left-0 z-50 w-28 opacity-95 drop-shadow-[0_10px_16px_#000a]"><CartaAluno aluno={arrastado} /></div>}
    </div>
  )
}
