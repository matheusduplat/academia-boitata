import { andarLiberado, ANDARES_POR_RUINA, grupoAtual, localDo, poderDoGrupo, RUINAS } from '@boitata/combate'
import { Flame, Lock, Tent } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'

const EM_BREVE = ['Forte Esquecido', 'Mercado das Sombras', 'Grutas da Baía', 'Torre dos Sonhos']

/** Os andares são portas em arco; a cor do poder compara o grupo com o sugerido. */
export function Mapa() {
  const { jogo, andarEscolhido, definir } = useJogo()
  const { expedicao, prova } = jogo
  const poder = poderDoGrupo(grupoAtual(jogo))
  const aqui = expedicao?.andar ?? jogo.parada
  const [vista, setVista] = useState<number | null>(null)
  // Sem escolha do jogador, o mapa acompanha o grupo.
  const indice = vista ?? localDo(aqui).indice
  const ruina = RUINAS[indice]!

  return (
    <section className="moldura p-4" aria-label="Mapa">
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Ruínas">
        {RUINAS.map((r, i) => {
          const aberta = andarLiberado(jogo) > i * ANDARES_POR_RUINA
          return (
            <Button key={r.nome} variant={i === indice ? 'default' : 'secondary'} className="h-10 px-3" aria-pressed={i === indice} disabled={!aberta} onClick={() => setVista(i === localDo(aqui).indice ? null : i)}>
              {!aberta && <Lock aria-hidden />} {r.nome}
            </Button>
          )
        })}
      </div>
      <p className="mb-4 text-sm text-muted-foreground">
        {andarEscolhido ? `O grupo vai para ${localDo(andarEscolhido).ruina.nome}, andar ${localDo(andarEscolhido).andar}, quando a luta acabar.` : <>Toque em uma porta para mandar o grupo para lá. O número é o <Ajuda alvo="poder sugerido" titulo="Poder sugerido">{['Verde: seu grupo já alcança. Laranja: ainda está abaixo.', 'É só uma referência. As runas certas vencem com menos.']}</Ajuda>.</>}
      </p>
      <ol className="grid grid-cols-5 gap-x-2 gap-y-4 md:grid-cols-10">
        {ruina.recomendado.map((rec, i) => {
          const local = i + 1
          const n = indice * ANDARES_POR_RUINA + local
          const aberto = n <= andarLiberado(jogo)
          const atual = n === aqui
          const chefe = local === ANDARES_POR_RUINA
          const descanso = local === ruina.descanso
          return (
            <li key={n} className="flex flex-col items-center gap-1.5">
              <button type="button" disabled={!!prova || !aberto} aria-pressed={atual}
                aria-label={`Andar ${local}${chefe ? `, ${ruina.chefe}` : descanso ? ', descanso' : ''}, poder sugerido ${rec}`}
                onClick={() => definir({ andarEscolhido: atual ? null : n })}
                className={cn(
                  'relative flex h-20 w-full max-w-16 flex-col items-center justify-center gap-0.5 rounded-t-full rounded-b-md border-4 border-[#6b3a2a] bg-[#0a1d22] font-heading text-xl text-muted-foreground outline-none transition-transform focus-visible:ring-3 focus-visible:ring-ring enabled:hover:-translate-y-0.5',
                  aberto && 'border-[#c26a4c] text-foreground',
                  n <= jogo.maiorAndar && 'bg-[#1f5a49]',
                  n === andarEscolhido && !atual && 'border-dashed border-[#ffe08a]',
                  atual && 'border-[#ffe08a] bg-primary text-primary-foreground shadow-[0_0_18px_#ff816399]',
                )}>
                {!aberto ? <Lock className="size-5" aria-hidden /> : <>
                  {chefe && <Flame className="size-5" aria-hidden />}
                  {descanso && <Tent className="size-4" aria-hidden />}
                  {local}
                </>}
              </button>
              <span className={cn('text-xs font-semibold tabular-nums', poder >= rec ? 'text-[#8fe07a]' : 'text-[#ffb45c]')}>{numero(rec)}</span>
            </li>
          )
        })}
      </ol>
      <p className="mt-5 text-sm text-muted-foreground">Em breve: {EM_BREVE.join(', ')}.</p>
    </section>
  )
}
