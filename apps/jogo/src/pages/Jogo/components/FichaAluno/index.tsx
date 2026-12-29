import {
  AFINIDADE, ATRIBUTOS, atributosDe, AURAS, custoMelhoria, custoTreino, encaixarRuna, feiticoDasRunas, iniciarProva, MELHORIA_MAXIMA, melhorarEquipado, NIVEL_MAXIMO, NOME_ATRIBUTO, NOME_MATERIA, NOME_RUNA, NOME_TIPO,
  podeFazerProva, RUNAS, TIPOS_ITEM, TRACOS, treinar, xpParaSubir, type Aluno, type Runa,
} from '@boitata/combate'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { COR_ELEMENTO, COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Retrato } from '../Retrato'
import { IconeRuna } from '../Runa'

export function FichaAluno({ aluno }: { aluno: Aluno }) {
  const { jogo, aplicar } = useJogo()
  const [espaco, setEspaco] = useState<0 | 1 | 2 | null>(null)
  const magia = feiticoDasRunas(aluno.runas)
  const at = atributosDe(aluno)
  const noTeto = aluno.nivel >= NIVEL_MAXIMO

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
        <p className="text-sm text-muted-foreground"><strong className="text-foreground">{TRACOS[aluno.traco].nome}:</strong> {TRACOS[aluno.traco].descricao}</p>
        {aluno.mestre && <p className="mt-1 text-sm text-[#ffe08a]">{AURAS[aluno.materia].nome}: {AURAS[aluno.materia].descricao}</p>}
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold">Feitiço</h4>
        <div className="flex gap-2">
          {aluno.runas.map((r, i) => (
            <button key={i} type="button" aria-pressed={espaco === i} aria-label={`Espaço ${i + 1}: ${r ? NOME_RUNA[r] : 'vazio'}`}
              onClick={() => setEspaco(espaco === i ? null : (i as 0 | 1 | 2))}
              className={cn('grid size-12 shrink-0 place-items-center rounded-lg bg-muted outline-none ring-ring focus-visible:ring-3', espaco === i && 'ring-2')}>
              {r ? <IconeRuna runa={r} className="size-6" /> : <Plus className="size-4 text-muted-foreground" />}
            </button>
          ))}
          <p className="min-w-0 self-center text-sm leading-snug">
            {magia ? <><strong style={{ color: COR_ELEMENTO[magia.feitico.elemento] }}>{magia.feitico.nome}{magia.reforco > 1 && ' +20%'}</strong><br /><span className="text-muted-foreground">{magia.feitico.descricao}</span></> : 'Encaixe runas para formar um feitiço.'}
          </p>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2 text-sm" aria-label={`Afinidade de ${NOME_MATERIA[aluno.materia]}`}>
          {([['dano', 'Dano'], ['escudo', 'Escudo'], ['cura', 'Cura']] as const).map(([k, nome]) => {
            const v = Math.round((AFINIDADE[aluno.materia][k] - 1) * 100)
            return <li key={k} className="rounded-md bg-muted px-2 py-1">{nome} <strong className="tabular-nums" style={{ color: v > 0 ? '#a9f57e' : '#ff9d9d' }}>{v > 0 ? '+' : ''}{v}%</strong></li>
          })}
        </ul>
        {espaco !== null && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Runas guardadas">
            {RUNAS.map((r) => (
              <Button key={r} variant="secondary" className="h-10" disabled={jogo.runas[r] <= 0} onClick={() => encaixar(r)}>
                <IconeRuna runa={r} className="size-4" /> {jogo.runas[r]}
              </Button>
            ))}
            {aluno.runas[espaco] && <Button variant="ghost" className="h-10" onClick={() => encaixar(null)}>Tirar</Button>}
          </div>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
        {ATRIBUTOS.map((a) => (
          <div key={a} className="flex justify-between gap-2">
            <dt className="text-muted-foreground">{NOME_ATRIBUTO[a]}</dt>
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

      {noTeto ? (
        !aluno.mestre && (
          <div className="flex flex-col gap-2">
            <Button className="h-11" disabled={!podeFazerProva(jogo, aluno)} onClick={() => aplicar((e) => iniciarProva(e, aluno.id))}>Fazer a Prova de Mestre</Button>
            {jogo.expedicao && <p className="text-sm text-muted-foreground">Disponível quando o grupo voltar à escola.</p>}
          </div>
        )
      ) : (
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="mb-1 flex justify-between text-sm"><span>Nível {aluno.nivel}</span><span className="text-muted-foreground tabular-nums">{numero(aluno.xp)} / {numero(xpParaSubir(aluno.nivel))}</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(aluno.xp / xpParaSubir(aluno.nivel)) * 100}%` }} /></div>
          </div>
          <Button variant="secondary" className="h-10" disabled={jogo.ouro < custoTreino(aluno)} onClick={() => aplicar((e) => treinar(e, aluno.id))}>Treinar, {custoTreino(aluno)} de ouro</Button>
        </div>
      )}
    </article>
  )
}
