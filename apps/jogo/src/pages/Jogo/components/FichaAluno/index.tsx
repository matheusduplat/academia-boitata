import {
  ACOES_DO_FEITICO_PROPRIO, AFINIDADE, AURAS, chanceDePassar, encaixarRuna, explicarFeitico, feiticoDasRunas, HEROIS, melhorMateriaPara, NOME_MATERIA, NOME_RUNA, prontoParaProva, RUNAS, SOBRE_RUNA, type Aluno, type EspacosDeRuna, type Materia, type Runa,
} from '@boitata/combate'
import { Plus } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { avisar } from '@/utility/avisos'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'
import { menosAnimacao } from '@/utility/animacao'
import { lerChance } from '@/utility/hooks/Jogo/useChances'
import { soar } from '@/utility/som'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Abas } from '../Abas'
import { Ajuda, AjudaDoBotao } from '../Ajuda'
import { PedraRuna } from '../Runa/Pedra'
import { Atributos } from './Atributos'
import { Capa } from './Capa'
import { Equipamentos } from './Equipamentos'

function ChanceDaProva({ aluno }: { aluno: Aluno }) {
  const { nome, cor } = lerChance(useMemo(() => chanceDePassar(aluno), [aluno]))
  return <span><Ajuda alvo="Chance de passar" titulo="Chance de passar">{['O jogo testa como a pessoa está agora na prova.', 'Níveis, itens melhores e o feitiço das runas aumentam a chance.']}</Ajuda>: <strong style={{ color: cor }}>{nome}</strong></span>
}

const PAPEIS = [['dano', 'dano'], ['escudo', 'escudo'], ['cura', 'cura']] as const
/** Em uma linha, com que tipo de feitiço a matéria rende mais; os números ficam na ajuda. */
function MelhorCom({ materia }: { materia: Materia }) {
  const a = AFINIDADE[materia]
  const melhor = PAPEIS.reduce((x, y) => (a[y[0]] > a[x[0]] ? y : x))
  const igual = PAPEIS.every(([k]) => a[k] === a.dano)
  const pct = (n: number) => { const v = Math.round((n - 1) * 100); return v === 0 ? 'rende o normal' : `rende ${Math.abs(v)}% ${v > 0 ? 'mais' : 'menos'}` }
  return (
    <p className="mt-3 text-sm"><Ajuda alvo={igual ? 'Serve com qualquer feitiço' : 'Rende mais com'} titulo={`Quem é de ${NOME_MATERIA[materia]}`}>{PAPEIS.map(([k, nome]) => `Feitiço de ${nome}: ${pct(a[k])}.`)}</Ajuda>{!igual && <>: <strong className="text-[#a9f57e]">feitiços de {melhor[1]}</strong></>}</p>
  )
}

export function FichaAluno({ aluno, acoes }: { aluno: Aluno; acoes?: ReactNode }) {
  const { jogo, provaPendente, abaDaFicha, aplicar, definir } = useJogo()
  const [espaco, setEspaco] = useState<0 | 1 | 2 | null>(null)
  const escolhas = useRef<HTMLDivElement>(null)
  // No celular a lista nasce atrás da barra de baixo, e o toque parece não fazer nada.
  useEffect(() => { if (espaco !== null) escolhas.current?.scrollIntoView({ behavior: menosAnimacao() ? 'auto' : 'smooth', block: 'nearest' }) }, [espaco])
  const magia = feiticoDasRunas(aluno.runas)
  const heroi = aluno.heroi && HEROIS[aluno.heroi]

  /** O que a runa formaria no espaço escolhido, sem estragar a surpresa do que ainda não foi descoberto. */
  const previsao = (runa: Runa) => {
    if (espaco === null) return null
    const runas = [...aluno.runas] as EspacosDeRuna
    runas[espaco] = runa
    const { feitico, reforco } = feiticoDasRunas(runas)!
    if (!jogo.descobertos.includes(feitico.id)) return 'Forma um feitiço que você ainda não descobriu!'
    return `Forma ${feitico.nome}${reforco > 1 ? ', reforçado em 20%' : ''}.`
  }

  const encaixar = (runa: Runa | null) => {
    if (espaco === null) return
    const antes = jogo.descobertos.length
    aplicar((e) => encaixarRuna(e, aluno.id, espaco, runa))
    const { descobertos, alunos } = useJogo.getState().jogo
    if (descobertos.length > antes) soar('descoberta')
    if (descobertos.length > antes) avisar.certo(`Feitiço descoberto: ${feiticoDasRunas(alunos.find((a) => a.id === aluno.id)!.runas)!.feitico.nome}`)
    setEspaco(null)
  }

  const feitico = (
    <div>
      <h4 className="mb-2 text-sm font-semibold"><Ajuda alvo="Como montar um feitiço" titulo="Como montar um feitiço">{['Toque em um espaço e escolha uma runa. A mistura decide o feitiço.', 'Quem usa lança sem ninguém mandar, em um turno sim e outro não.', 'A terceira runa cria uma receita nova ou reforça o feitiço em 20%.']}</Ajuda></h4>
      <div className="flex gap-2">
        {aluno.runas.map((r, i) => (
          <AjudaDoBotao key={i} titulo={r ? `Runa de ${NOME_RUNA[r]}` : 'Espaço livre'} cor={r ? COR_ELEMENTO[r] : undefined} botao={<button type="button" aria-pressed={espaco === i} aria-label={`Espaço ${i + 1}: ${r ? NOME_RUNA[r] : 'vazio'}`}
            onClick={() => setEspaco(espaco === i ? null : (i as 0 | 1 | 2))}
            className={cn('grid size-12 shrink-0 place-items-center rounded-lg bg-muted outline-none ring-ring focus-visible:ring-3', espaco === i && 'ring-2')}>
            {r ? <PedraRuna runa={r} className="size-10" /> : <Plus className="size-4 text-muted-foreground" />}
          </button>}>{r ? SOBRE_RUNA[r] : 'Encaixe uma runa aqui para mudar ou reforçar o feitiço.'}</AjudaDoBotao>
        ))}
        <p className="min-w-0 self-center text-sm leading-snug">
          {magia ? <><strong style={{ color: COR_ELEMENTO[magia.feitico.elemento] }}><Ajuda alvo={<>{magia.feitico.nome}{magia.reforco > 1 && ' +20%'}</>} titulo={magia.feitico.nome} cor={COR_ELEMENTO[magia.feitico.elemento]}>{[...explicarFeitico(magia.feitico, aluno, magia.reforco), magia.reforco > 1 ? 'A terceira runa reforça tudo em 20%.' : null, aluno.materia !== melhorMateriaPara(magia.feitico) ? `Renderia mais com alguém de ${NOME_MATERIA[melhorMateriaPara(magia.feitico)]}.` : null]}</Ajuda></strong><br /><span className="text-muted-foreground">{magia.feitico.descricao}</span></> : 'Encaixe runas para formar um feitiço.'}
        </p>
      </div>
      <MelhorCom materia={aluno.materia} />
      {heroi && (
        <p className="mt-3 text-sm"><span className="text-muted-foreground">Só de {aluno.nome}: </span><strong style={{ color: COR_ELEMENTO[heroi.feitico.elemento] }}><Ajuda alvo={heroi.feitico.nome} titulo={heroi.feitico.nome} cor={COR_ELEMENTO[heroi.feitico.elemento]}>{[...explicarFeitico(heroi.feitico, aluno), `Sai sozinho a cada ${ACOES_DO_FEITICO_PROPRIO} ações, além do feitiço das runas.`]}</Ajuda></strong></p>
      )}
      {espaco !== null && (
        <div ref={escolhas} className="mt-3 flex scroll-my-3 flex-col items-start gap-1.5 max-lg:scroll-mb-24" role="group" aria-label="Runas guardadas">
          <p className="text-sm text-muted-foreground">Escolha a runa do espaço {espaco + 1}.{aluno.runas[espaco] && ' A que sair volta para a mochila.'}</p>
          {RUNAS.map((r) => {
            const tem = jogo.runas[r] > 0
            return (
              <Button key={r} variant="secondary" className="h-auto min-h-11 w-full justify-start gap-3 px-3 py-1.5 text-left whitespace-normal" disabled={!tem} onClick={() => encaixar(r)}>
                <PedraRuna runa={r} className="size-8" enfeite />
                <span className="w-20 shrink-0">{NOME_RUNA[r]} <span className="tabular-nums">{jogo.runas[r]}</span></span>
                <span className="min-w-0 flex-1 text-sm font-medium">{tem ? previsao(r) : 'Você não tem. Dá para comprar na Escola.'}</span>
              </Button>
            )
          })}
          {aluno.runas[espaco] && <Button variant="ghost" className="h-10" onClick={() => encaixar(null)}>Tirar</Button>}
        </div>
      )}
    </div>
  )

  return (
    <article className="moldura flex flex-col gap-4 overflow-hidden p-4 pt-0" aria-label={`Ficha de ${aluno.nome}`}>
      <Capa aluno={aluno} />
      {acoes}
      {prontoParaProva(aluno) && (
          <div className="flex flex-col gap-2">
            <p className="flex flex-wrap justify-between gap-x-3 text-sm">
              <span><Ajuda alvo="Prova de Mestre" titulo="Prova de Mestre">{[heroi ? `Até quem ensina volta a ser posto à prova: ${aluno.nome} enfrenta, sem o grupo, um eco da matéria a que dedicou a vida.` : `${aluno.nome} luta sem o grupo contra um eco da própria matéria.`, `Se passar, vira Mestre: fica 10% mais forte e pode dar ao grupo a ${AURAS[aluno.materia].nome}. ${AURAS[aluno.materia].descricao}`, 'Se não passar, não perde nada e pode tentar de novo.']}</Ajuda></span>
              <ChanceDaProva aluno={aluno} />
            </p>
            <Button className="h-11" disabled={!!jogo.prova || provaPendente === aluno.id} onClick={() => definir({ provaPendente: aluno.id })}>{provaPendente === aluno.id ? 'Começa quando a luta acabar' : 'Fazer a Prova de Mestre'}</Button>
          </div>
      )}

      <Abas rotulo={`Partes da ficha de ${aluno.nome}`} atual={abaDaFicha} aoMudar={(abaDaFicha) => definir({ abaDaFicha })} abas={[
        { id: 'feitico', nome: 'Feitiço', conteudo: feitico },
        { id: 'atributos', nome: 'Atributos', conteudo: <Atributos aluno={aluno} /> },
        { id: 'itens', nome: 'Itens', conteudo: <Equipamentos aluno={aluno} /> },
      ]} />
    </article>
  )
}
