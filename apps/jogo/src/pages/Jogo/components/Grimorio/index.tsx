import { explicarFeitico, FEITICOS, melhorMateriaPara, NOME_MATERIA, type Runa } from '@boitata/combate'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'
import { IconeRuna } from '../Runa'

export function Grimorio() {
  const { descobertos } = useJogo((s) => s.jogo)
  const conhecidos = FEITICOS.filter((f) => descobertos.includes(f.id))
  const faltam = FEITICOS.length - conhecidos.length
  return (
    <div className="moldura flex flex-col gap-4 p-4">
      <h2 className="font-heading text-xl">{conhecidos.length} de {FEITICOS.length} feitiços descobertos</h2>
      <p className="text-sm text-muted-foreground">
        Encaixe runas nos alunos para descobrir feitiços. Uma terceira runa sem receita própria reforça o feitiço das duas primeiras em 20%.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {conhecidos.map((f) => (
          <li key={f.id} className="rounded-lg bg-muted px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <strong style={{ color: COR_ELEMENTO[f.elemento] }}><Ajuda alvo={f.nome} titulo={f.nome} cor={COR_ELEMENTO[f.elemento]}>{[...explicarFeitico(f), `Rende mais com alunos de ${NOME_MATERIA[melhorMateriaPara(f)]}.`]}</Ajuda></strong>
              <span className="flex gap-1">{f.id.split('+').map((r, i) => <IconeRuna key={i} runa={r as Runa} className="size-4" />)}</span>
            </div>
            <p className="text-sm text-muted-foreground">{f.descricao}</p>
          </li>
        ))}
        {Array.from({ length: faltam }, (_, i) => <li key={i} className="grid min-h-18 place-items-center rounded-lg border-2 border-dashed border-border font-heading text-2xl text-muted-foreground" aria-hidden>?</li>)}
      </ul>
    </div>
  )
}
