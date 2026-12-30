import { andarLiberado, grupoAtual, poderDoGrupo, RUINA } from '@boitata/combate'
import { Flame, Lock, Tent } from 'lucide-react'
import { cn } from '@/lib/utils'
import { numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'

const PROXIMAS = ['Ladeiras Assombradas', 'Forte Esquecido', 'Mercado das Sombras', 'Grutas da Baía', 'Torre dos Sonhos']

/** Os andares são as portas em arco do porão; a cor do poder compara o grupo com o sugerido. */
export function Mapa() {
  const { jogo, andarEscolhido, definir } = useJogo()
  const { expedicao, prova } = jogo
  const poder = poderDoGrupo(grupoAtual(jogo))
  const aqui = expedicao?.andar ?? jogo.parada
  // Durante a descida, o grupo termina a luta e segue para a porta escolhida.
  const escolher = (n: number) => definir({ andarEscolhido: n === aqui ? null : n })

  return (
    <section className="moldura p-4" aria-label="Mapa">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-heading text-xl">{RUINA.nome}</h2>
        <p className="text-sm text-muted-foreground">{andarEscolhido ? `O grupo vai para o andar ${andarEscolhido} quando a luta acabar.` : 'Toque em uma porta para mandar o grupo para lá. '}{!andarEscolhido && <>O número é o <Ajuda alvo="poder sugerido" titulo="Poder sugerido">{['Verde: seu grupo já alcança. Laranja: ainda está abaixo.', 'É só uma referência. As runas certas vencem com menos.']}</Ajuda>.</>}</p>
      </div>
      <ol className="grid grid-cols-5 gap-x-2 gap-y-4 md:grid-cols-10">
        {RUINA.recomendado.map((rec, i) => {
          const n = i + 1
          const aberto = n <= andarLiberado(jogo)
          const atual = n === aqui
          const chefe = n === RUINA.andares
          return (
            <li key={n} className="flex flex-col items-center gap-1.5">
              <button type="button" disabled={!!prova || !aberto} aria-pressed={atual}
                aria-label={`Andar ${n}${chefe ? ', Boitatá' : n === RUINA.descanso ? ', descanso' : ''}, poder sugerido ${rec}`}
                onClick={() => escolher(n)}
                className={cn(
                  'relative flex h-20 w-full max-w-16 flex-col items-center justify-center gap-0.5 rounded-t-full rounded-b-md border-4 border-[#6b3a2a] bg-[#0a1d22] font-heading text-xl text-muted-foreground outline-none transition-transform focus-visible:ring-3 focus-visible:ring-ring enabled:hover:-translate-y-0.5',
                  aberto && 'border-[#c26a4c] text-foreground',
                  n <= jogo.maiorAndar && 'bg-[#1f5a49]',
                  n === andarEscolhido && !atual && 'border-dashed border-[#ffe08a]',
                  atual && 'border-[#ffe08a] bg-primary text-primary-foreground shadow-[0_0_18px_#ff816399]',
                )}>
                {!aberto ? <Lock className="size-5" aria-hidden /> : <>
                  {chefe && <Flame className="size-5" aria-hidden />}
                  {n === RUINA.descanso && <Tent className="size-4" aria-hidden />}
                  {n}
                </>}
              </button>
              <span className={cn('text-xs font-semibold tabular-nums', poder >= rec ? 'text-[#8fe07a]' : 'text-[#ffb45c]')}>{numero(rec)}</span>
            </li>
          )
        })}
      </ol>
      <h3 className="mt-5 mb-2 text-sm font-semibold">Próximas Ruínas</h3>
      <ul className="flex flex-wrap gap-2">
        {PROXIMAS.map((nome) => <li key={nome} className="flex items-center gap-1.5 rounded-lg bg-muted px-3 py-1.5 text-sm text-muted-foreground"><Lock className="size-3.5" aria-hidden /> {nome}</li>)}
      </ul>
      <p className="mt-2 text-sm text-muted-foreground">Ainda não fazem parte deste protótipo.</p>
    </section>
  )
}
