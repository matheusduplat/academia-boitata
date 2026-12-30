import { andarLiberado, ANDARES, ANDARES_POR_RUINA, localDo, RUINAS } from '@boitata/combate'
import { Flame, Lock, Tent } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { numero } from '@/utility/enumsAndObject/visual'
import { lerChance, useChances } from '@/utility/hooks/Jogo/useChances'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'

const EM_BREVE = ['Mercado das Sombras', 'Grutas da Baía', 'Torre dos Sonhos']

/** Os andares são portas em arco; a cor do número é a chance de o grupo vencer. */
export function Mapa() {
  const { jogo, andarEscolhido, definir } = useJogo()
  const { expedicao, prova } = jogo
  const aqui = expedicao?.andar ?? jogo.parada
  const [vista, setVista] = useState<number | null>(null)
  // Sem escolha do jogador, o mapa acompanha o grupo.
  const indice = vista ?? localDo(aqui).indice
  const ruina = RUINAS[indice]!
  const abertos = ruina.recomendado.map((_, i) => indice * ANDARES_POR_RUINA + i + 1).filter((n) => n <= andarLiberado(jogo))
  const chances = useChances(abertos)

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
        {andarEscolhido ? `O grupo vai para ${localDo(andarEscolhido).ruina.nome}, andar ${localDo(andarEscolhido).andar}, quando a luta acabar.` : <>Toque em uma porta para mandar o grupo para lá. O número é o poder sugerido, e a cor é a <Ajuda alvo="chance do seu grupo" titulo="Chance de vencer">{['Verde: alta. Amarelo: média. Vermelho: baixa.', 'O jogo testa o seu grupo de agora contra cada andar. Por isso, com as runas erradas, um poder maior ainda pode perder.']}</Ajuda>.</>}
      </p>
      <ol className="grid grid-cols-5 gap-x-2 gap-y-4 md:grid-cols-10">
        {ruina.recomendado.map((rec, i) => {
          const local = i + 1
          const n = indice * ANDARES_POR_RUINA + local
          const aberto = n <= andarLiberado(jogo)
          const atual = n === aqui
          const chefe = local === ANDARES_POR_RUINA
          const descanso = local === ruina.descanso
          const chance = aberto ? lerChance(chances[i] ?? 0) : null
          return (
            <li key={n} className="flex flex-col items-center gap-1.5">
              <button type="button" disabled={!!prova || !aberto} aria-pressed={atual}
                aria-label={`Andar ${local}${chefe ? `, ${ruina.chefe}` : descanso ? ', descanso' : ''}, poder sugerido ${rec}${chance ? `, chance ${chance.nome.toLowerCase()}` : ''}`}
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
              <span className="text-xs font-semibold text-muted-foreground tabular-nums" style={{ color: chance?.cor }}>{numero(rec)}</span>
            </li>
          )
        })}
      </ol>
      <p className="mt-5 text-sm text-muted-foreground">{jogo.maiorAndar >= ANDARES && <strong className="text-foreground">Você venceu todas as Ruínas abertas! </strong>}Em breve: {EM_BREVE.join(', ')}.</p>
    </section>
  )
}
