import {
  ACOES_DO_FEITICO_PROPRIO, AFINIDADE, ATRIBUTOS, atributosDe, AURAS, custoMelhoria, encaixarRuna, explicarFeitico, feiticoDasRunas, HEROIS, melhorMateriaPara, MELHORIA_MAXIMA, melhorarEquipado, NIVEL_DA_PROVA, NIVEL_MAXIMO, NOME_ATRIBUTO, NOME_MATERIA, NOME_RUNA, NOME_TIPO,
  prontoParaProva, RUNAS, SOBRE_ATRIBUTO, SOBRE_MATERIA, SOBRE_RUNA, TIPOS_ITEM, TRACOS, xpParaSubir, type Aluno, type EspacosDeRuna, type Runa,
} from '@boitata/combate'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { COR_ELEMENTO, COR_MATERIA, COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda, AjudaDoBotao } from '../Ajuda'
import { Retrato } from '../Retrato'
import { IconeRuna } from '../Runa'

export function FichaAluno({ aluno }: { aluno: Aluno }) {
  const { jogo, provaPendente, aplicar, definir } = useJogo()
  const [espaco, setEspaco] = useState<0 | 1 | 2 | null>(null)
  const magia = feiticoDasRunas(aluno.runas)
  const at = atributosDe(aluno)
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
    if (descobertos.length > antes) toast.success(`Feitiço descoberto: ${feiticoDasRunas(alunos.find((a) => a.id === aluno.id)!.runas)!.feitico.nome}`)
    setEspaco(null)
  }

  return (
    <article className="flex flex-col gap-4 moldura p-4">
      <div className="flex gap-4">
        <Retrato aluno={aluno} className="size-28 shrink-0 rounded-lg" />
        <div className="min-w-0">
        <h3 className="font-heading text-2xl">{aluno.nome}</h3>
        {heroi && <p className="text-sm font-semibold text-[#ffd98a]"><Ajuda alvo={heroi.titulo} titulo={aluno.nome}>{heroi.historia}</Ajuda></p>}
        <p className="text-sm text-muted-foreground"><Ajuda alvo={NOME_MATERIA[aluno.materia]} titulo={NOME_MATERIA[aluno.materia]} cor={COR_MATERIA[aluno.materia]} className="font-semibold text-foreground">{SOBRE_MATERIA[aluno.materia]}</Ajuda>{' e '}<Ajuda alvo={TRACOS[aluno.traco].nome} titulo={TRACOS[aluno.traco].nome} className="font-semibold text-foreground">{[TRACOS[aluno.traco].descricao, 'Cada aluno nasce com um traço, que não muda.']}</Ajuda></p>
        {aluno.mestre && <p className="mt-1 text-sm text-[#ffe08a]"><Ajuda alvo={AURAS[aluno.materia].nome} titulo={AURAS[aluno.materia].nome}>{[AURAS[aluno.materia].descricao, 'Só vale a aura do Mestre com maior poder no grupo. Se ele cair, passa para o próximo.']}</Ajuda></p>}
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold"><Ajuda alvo="Feitiço" titulo="Como montar um feitiço">{['Toque em um espaço e escolha uma runa. A mistura decide o feitiço.', 'O aluno lança sozinho, em um turno sim e outro não.', 'A terceira runa cria uma receita nova ou reforça o feitiço em 20%.']}</Ajuda></h4>
        <div className="flex gap-2">
          {aluno.runas.map((r, i) => (
            <AjudaDoBotao key={i} titulo={r ? `Runa de ${NOME_RUNA[r]}` : 'Espaço livre'} cor={r ? COR_ELEMENTO[r] : undefined} botao={<button type="button" aria-pressed={espaco === i} aria-label={`Espaço ${i + 1}: ${r ? NOME_RUNA[r] : 'vazio'}`}
              onClick={() => setEspaco(espaco === i ? null : (i as 0 | 1 | 2))}
              className={cn('grid size-12 shrink-0 place-items-center rounded-lg bg-muted outline-none ring-ring focus-visible:ring-3', espaco === i && 'ring-2')}>
              {r ? <IconeRuna runa={r} className="size-6" /> : <Plus className="size-4 text-muted-foreground" />}
            </button>}>{r ? SOBRE_RUNA[r] : 'Encaixe uma runa aqui para mudar ou reforçar o feitiço.'}</AjudaDoBotao>
          ))}
          <p className="min-w-0 self-center text-sm leading-snug">
            {magia ? <><strong style={{ color: COR_ELEMENTO[magia.feitico.elemento] }}><Ajuda alvo={<>{magia.feitico.nome}{magia.reforco > 1 && ' +20%'}</>} titulo={magia.feitico.nome} cor={COR_ELEMENTO[magia.feitico.elemento]}>{[...explicarFeitico(magia.feitico, aluno, magia.reforco), magia.reforco > 1 ? 'A terceira runa reforça tudo em 20%.' : null, aluno.materia !== melhorMateriaPara(magia.feitico) ? `Renderia mais com um aluno de ${NOME_MATERIA[melhorMateriaPara(magia.feitico)]}.` : null]}</Ajuda></strong><br /><span className="text-muted-foreground">{magia.feitico.descricao}</span></> : 'Encaixe runas para formar um feitiço.'}
          </p>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2 text-sm" aria-label={`Afinidade de ${NOME_MATERIA[aluno.materia]}`}>
          {([['dano', 'Dano'], ['escudo', 'Escudo'], ['cura', 'Cura']] as const).map(([k, nome]) => {
            const v = Math.round((AFINIDADE[aluno.materia][k] - 1) * 100)
            return <li key={k} className="rounded-md bg-muted px-2 py-1"><Ajuda alvo={nome} titulo={`${nome} ${v > 0 ? '+' : ''}${v}%`}>{`Alunos de ${NOME_MATERIA[aluno.materia]} rendem ${Math.abs(v)}% ${v > 0 ? 'mais' : 'menos'} com feitiços de ${nome.toLowerCase()}.`}</Ajuda> <strong className="tabular-nums" style={{ color: v > 0 ? '#a9f57e' : '#ff9d9d' }}>{v > 0 ? '+' : ''}{v}%</strong></li>
          })}
        </ul>
        {heroi && (
          <p className="mt-3 text-sm"><span className="text-muted-foreground">Só de {aluno.nome}: </span><strong style={{ color: COR_ELEMENTO[heroi.feitico.elemento] }}><Ajuda alvo={heroi.feitico.nome} titulo={heroi.feitico.nome} cor={COR_ELEMENTO[heroi.feitico.elemento]}>{[...explicarFeitico(heroi.feitico, aluno), `Sai sozinho a cada ${ACOES_DO_FEITICO_PROPRIO} ações, além do feitiço das runas.`]}</Ajuda></strong></p>
        )}
        {espaco !== null && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Runas guardadas">
            {RUNAS.map((r) => (
              <AjudaDoBotao key={r} titulo={`Runa de ${NOME_RUNA[r]}`} cor={COR_ELEMENTO[r]} botao={(
                <Button variant="secondary" className="h-10 disabled:pointer-events-auto" disabled={jogo.runas[r] <= 0} onClick={() => encaixar(r)}>
                  <IconeRuna runa={r} className="size-4" /> {NOME_RUNA[r]} {jogo.runas[r]}
                </Button>
              )}>{[SOBRE_RUNA[r], previsao(r), jogo.runas[r] <= 0 ? 'Você não tem nenhuma. Dá para comprar na Escola.' : null]}</AjudaDoBotao>
            ))}
            {aluno.runas[espaco] && <Button variant="ghost" className="h-10" onClick={() => encaixar(null)}>Tirar</Button>}
          </div>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
        {ATRIBUTOS.map((a) => (
          <div key={a} className="flex justify-between gap-2">
            <dt className="text-muted-foreground"><Ajuda alvo={NOME_ATRIBUTO[a]} titulo={NOME_ATRIBUTO[a]}>{SOBRE_ATRIBUTO[a]}</Ajuda></dt>
            <dd className="font-semibold tabular-nums">{numero(at[a])}{a === 'critico' && '%'}</dd>
          </div>
        ))}
      </dl>

      <ul className="flex flex-col gap-2 text-sm">
        {TIPOS_ITEM.map((t) => {
          const item = aluno.equipamentos[t]
          const noMaximo = (item?.melhoria ?? 0) >= MELHORIA_MAXIMA
          return (
            <li key={t} className="flex min-h-12 items-center justify-between gap-3 rounded-lg bg-muted px-3 py-1.5">
              {item ? (
                <>
                  <div className="min-w-0">
                    <p className="truncate font-semibold" style={{ color: COR_RARIDADE[item.raridade] }}>{item.nome}{!!item.melhoria && ` +${item.melhoria}`}</p>
                    <p className="text-muted-foreground">{ATRIBUTOS.filter((a) => item.bonus[a]).map((a) => `${NOME_ATRIBUTO[a]} +${item.bonus[a]!.toLocaleString('pt-BR')}`).join(', ')}</p>
                  </div>
                  {noMaximo ? <span className="shrink-0 text-muted-foreground">No máximo</span> : (
                    <Button variant="secondary" className="h-10 shrink-0" disabled={jogo.ouro < custoMelhoria(item)} onClick={() => aplicar((e) => melhorarEquipado(e, aluno.id, t))}>Melhorar, {numero(custoMelhoria(item))}</Button>
                  )}
                </>
              ) : <span className="text-muted-foreground">Sem {NOME_TIPO[t].toLowerCase()}</span>}
            </li>
          )
        })}
      </ul>

      {prontoParaProva(aluno) && (
          <div className="flex flex-col gap-2">
            <Button className="h-11" disabled={!!jogo.prova || provaPendente === aluno.id} onClick={() => definir({ provaPendente: aluno.id })}>{provaPendente === aluno.id ? 'Começa quando a luta acabar' : 'Fazer a Prova de Mestre'}</Button>
          </div>
      )}
      {aluno.nivel < NIVEL_MAXIMO && (
        <div>
          <div className="mb-1 flex justify-between text-sm"><Ajuda alvo={`Nível ${aluno.nivel}`} titulo="Nível">{['O aluno sobe de nível lutando, e todos os atributos crescem.', `No nível ${NIVEL_DA_PROVA}, pode fazer a Prova de Mestre. O máximo é ${NIVEL_MAXIMO}.`]}</Ajuda><span className="text-muted-foreground tabular-nums">{numero(aluno.xp)} / {numero(xpParaSubir(aluno.nivel))}</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(aluno.xp / xpParaSubir(aluno.nivel)) * 100}%` }} /></div>
        </div>
      )}
    </article>
  )
}
