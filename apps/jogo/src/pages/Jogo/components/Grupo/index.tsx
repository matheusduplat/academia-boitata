import { alternarNoGrupo, NOME_MATERIA, poderDeCombate, prontoParaProva, TAMANHO_GRUPO, type Aluno } from '@boitata/combate'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { COR_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { FichaAluno } from '../FichaAluno'
import { Retrato } from '../Retrato'

export function Grupo() {
  const { jogo, alunoAberto, aplicar, definir } = useJogo()
  const aluno = jogo.alunos.find((a) => a.id === alunoAberto) ?? jogo.alunos[0]!
  const noGrupo = jogo.grupo.includes(aluno.id)
  const cheio = !noGrupo && jogo.grupo.length >= TAMANHO_GRUPO
  const reserva = jogo.alunos.filter((a) => !jogo.grupo.includes(a.id))

  const carta = (a: Aluno) => (
    <li key={a.id}>
      <button type="button" aria-pressed={a.id === aluno.id} onClick={() => definir({ alunoAberto: a.id })} style={{ borderColor: a.id === aluno.id ? '#ffe08a' : COR_MATERIA[a.materia] }}
        className={cn('w-full overflow-hidden rounded-xl border-2 bg-muted text-center outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring', a.id === aluno.id && 'shadow-[0_0_14px_#ffe08a66]')}>
        <span className="relative block">
          <Retrato aluno={a} className="aspect-square w-full" />
          <span className="absolute bottom-1 left-1 rounded bg-[#0a1d22e0] px-1.5 py-0.5 text-xs font-semibold" style={{ color: COR_MATERIA[a.materia] }}>{NOME_MATERIA[a.materia]} {a.nivel}</span>
          {prontoParaProva(a) && <span className="absolute top-1 right-1 rounded bg-primary px-1.5 py-0.5 text-xs font-bold text-primary-foreground">Prova!</span>}
        </span>
        <span className="flex items-center justify-center gap-1 px-1 pt-1.5 font-semibold">{a.heroi && <Star className="size-4 shrink-0 fill-[#ffd98a] text-[#ffd98a]" role="img" aria-label="Herói" />}<span className="truncate">{a.nome}</span></span>
        <span className="block pb-1.5 text-sm text-[#ffd98a] tabular-nums">{numero(poderDeCombate(a))}</span>
      </button>
    </li>
  )

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="moldura p-4" aria-label="Alunos">
        <h2 className="mb-3 font-heading text-xl">Grupo, {jogo.grupo.length} de {TAMANHO_GRUPO}</h2>
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">{jogo.grupo.map((id) => carta(jogo.alunos.find((a) => a.id === id)!))}</ul>
        {reserva.length > 0 && <><h2 className="mt-5 mb-3 font-heading text-xl">Reserva</h2><ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">{reserva.map(carta)}</ul></>}
        {jogo.expedicao && <p className="mt-4 text-sm text-muted-foreground">Suas trocas valem a partir da próxima luta.</p>}
      </section>
      <div className="flex flex-col gap-3">
        <FichaAluno key={aluno.id} aluno={aluno} />
        {jogo.alunos.length > 3 && (
          <Button variant="secondary" className="h-11 text-base" disabled={cheio || (noGrupo && jogo.grupo.length === 1)} onClick={() => aplicar((e) => alternarNoGrupo(e, aluno.id))}>
            {noGrupo ? 'Tirar do grupo' : cheio ? `Grupo cheio (${TAMANHO_GRUPO})` : 'Colocar no grupo'}
          </Button>
        )}
      </div>
    </div>
  )
}
