import { ATRIBUTOS, atributosDe, NOME_ATRIBUTO, SOBRE_ATRIBUTO, type Aluno, type Atributos as Valores } from '@boitata/combate'
import { Brain, Crosshair, Heart, Shield, Wand2, Wind, type LucideIcon } from 'lucide-react'
import { numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'

const ICONE: Record<keyof Valores, LucideIcon> = { vida: Heart, poder: Wand2, defesa: Shield, velocidade: Wind, critico: Crosshair, controle: Brain }

/** Cada barra compara o aluno com o melhor da academia; a ponta dourada vem dos equipamentos. */
export function Atributos({ aluno }: { aluno: Aluno }) {
  const alunos = useJogo((s) => s.jogo.alunos)
  const total = atributosDe(aluno)
  const proprio = atributosDe({ ...aluno, equipamentos: {} })
  const melhores = alunos.map(atributosDe)

  return (
    <div>
      <h4 className="mb-3 text-sm font-semibold"><Ajuda alvo="Como ler as barras" titulo="Como ler as barras">{['Barra cheia é o melhor da academia naquele atributo.', 'Azul é da própria pessoa; dourado vem dos equipamentos.']}</Ajuda></h4>
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {ATRIBUTOS.map((a) => {
          const Icone = ICONE[a]
          const maximo = Math.max(1, ...melhores.map((m) => m[a]))
          const extra = Math.round(total[a]) - Math.round(proprio[a])
          return (
            <div key={a}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <dt className="flex min-w-0 items-center gap-1.5"><Icone className="size-4 shrink-0 text-muted-foreground" aria-hidden /><Ajuda alvo={NOME_ATRIBUTO[a]} titulo={NOME_ATRIBUTO[a]}>{SOBRE_ATRIBUTO[a]}</Ajuda></dt>
                <dd className="font-bold tabular-nums">{numero(total[a])}{a === 'critico' && '%'}{extra > 0 && <span className="ml-1 text-xs font-semibold text-[#ffc861]">+{numero(extra)}</span>}</dd>
              </div>
              <div className="flex h-2 overflow-hidden rounded-full bg-[#0a1d22]" aria-hidden>
                <span className="bg-[#5cbcff]" style={{ width: `${(proprio[a] / maximo) * 100}%` }} />
                <span className="bg-[#ffc861]" style={{ width: `${((total[a] - proprio[a]) / maximo) * 100}%` }} />
              </div>
            </div>
          )
        })}
      </dl>
    </div>
  )
}
