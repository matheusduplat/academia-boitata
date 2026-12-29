import { equiparMelhores, grupoAtual, melhoriasNaMochila, NIVEL_MAXIMO, NOME_MATERIA, poderDeCombate, poderDoGrupo, TAMANHO_GRUPO, xpParaSubir } from '@boitata/combate'
import { Plus, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { COR_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Retrato } from '../Retrato'

export function Equipe() {
  const { jogo, vidas, aplicar, definir } = useJogo()
  const grupo = grupoAtual(jogo)
  const melhorias = melhoriasNaMochila(jogo)

  return (
    <section className="moldura p-4" aria-label="Equipe">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Zap className="size-5 text-[#ffd98a]" aria-hidden /> Poder do grupo <strong className="font-heading text-2xl font-normal text-[#ffd98a] tabular-nums">{numero(poderDoGrupo(grupo))}</strong>
        </h2>
        <Button variant={melhorias ? 'default' : 'secondary'} className="h-11 px-4 text-base" disabled={!melhorias} onClick={() => aplicar((e) => equiparMelhores(e))}>
          {melhorias ? 'Equipar os melhores itens' : 'Melhores itens equipados'}
        </Button>
      </div>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {grupo.map((a) => {
          const vida = vidas[a.id] ?? 1
          return (
            <li key={a.id}>
              <button type="button" onClick={() => definir({ aba: 'alunos', alunoAberto: a.id })} style={{ borderColor: COR_MATERIA[a.materia] }}
                className="flex w-full items-stretch overflow-hidden rounded-xl border-2 bg-muted text-left outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring max-sm:flex-col">
                <Retrato aluno={a} className={`w-full shrink-0 max-sm:h-24 sm:w-24 ${vida <= 0 ? 'grayscale' : ''}`} />
                <span className="flex min-w-0 flex-1 flex-col justify-between gap-1.5 p-2.5">
                  <span className="flex items-baseline justify-between gap-2">
                    <strong className="truncate">{a.nome}</strong>
                    <span className="shrink-0 text-sm text-muted-foreground">nv. {a.nivel}</span>
                  </span>
                  <span className="flex justify-between gap-2 text-sm"><span style={{ color: COR_MATERIA[a.materia] }}>{NOME_MATERIA[a.materia]}</span><span className="font-semibold tabular-nums">{numero(poderDeCombate(a))}</span></span>
                  <span className="flex flex-col gap-1" aria-label={`Vida ${Math.round(vida * 100)}%`}>
                    <span className="h-2.5 overflow-hidden rounded-full bg-[#0a1d22]"><span className="block h-full rounded-full transition-[width] duration-200" style={{ width: `${vida * 100}%`, background: vida < 0.35 ? '#ffd35c' : '#8fe07a' }} /></span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-[#0a1d22]"><span className="block h-full rounded-full bg-[#5cbcff]" style={{ width: `${a.nivel >= NIVEL_MAXIMO ? 100 : (a.xp / xpParaSubir(a.nivel)) * 100}%` }} /></span>
                  </span>
                </span>
              </button>
            </li>
          )
        })}
        {grupo.length < TAMANHO_GRUPO && (
          <li>
            <button type="button" onClick={() => definir({ aba: jogo.alunos.length > grupo.length ? 'alunos' : 'escola' })}
              className="flex h-full min-h-24 w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">
              <Plus className="size-6" aria-hidden /> {jogo.alunos.length > grupo.length ? 'Escolher aluno' : 'Matricular aluno'}
            </button>
          </li>
        )}
      </ul>
    </section>
  )
}
