import { NOME_RARIDADE, NOME_TIPO, PARTE_DA_SONECA, RUNAS, SONECA_MAXIMA } from '@boitata/combate'
import { Moon, Sparkles } from 'lucide-react'
import { useRef } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { COR_RARIDADE, duracao, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'
import { ArteItem } from '../ArteItem'
import { Moeda } from '../Moeda'
import { PedraRuna } from '../Runa/Pedra'

const HORAS = SONECA_MAXIMA / 3600
const PARTE = PARTE_DA_SONECA * 100
export const SOBRE_SONECA = [
  `Com o jogo fechado, o grupo ganha ${PARTE}% do ouro e da experiência que ganharia com ele aberto, por até ${HORAS} horas.`,
  'Em outra aba ou minimizado, o jogo continua aberto e rende normalmente.',
  'Na Soneca, itens e runas aparecem bem menos. Andares novos, só com o jogo aberto.',
]

/** O que o grupo trouxe enquanto o jogo ficou fechado. */
export function Soneca() {
  const { ganhoSoneca: g, definir } = useJogo()
  const fechar = () => definir({ ganhoSoneca: null })
  const continuar = useRef<HTMLButtonElement>(null)
  const cartao = 'flex items-center gap-2.5 rounded-xl bg-muted p-3'

  return (
    <AlertDialog open={!!g} onOpenChange={(aberto) => !aberto && fechar()}>
      <AlertDialogContent initialFocus={continuar} className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        {g && <>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Moon className="size-5 fill-[#ffe9c0] text-[#ffe9c0]" aria-hidden /> {g.segundos >= 3600 ? 'Enquanto você dormia' : 'Enquanto você esteve fora'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              O grupo treinou por {duracao(g.segundos)}{g.noLimite && ', o máximo por vez'}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col gap-2 text-left">
            <dl className="grid grid-cols-2 gap-2">
              <div className={cartao}><Moeda className="size-6" /><div><dt className="text-sm text-muted-foreground">Ouro</dt><dd className="text-lg font-bold tabular-nums">+{numero(g.ouro)}</dd></div></div>
              <div className={cartao}><Sparkles className="size-6 shrink-0 text-[#5cbcff]" aria-hidden /><div><dt className="text-sm text-muted-foreground">Experiência</dt><dd className="text-lg font-bold tabular-nums">+{numero(g.xp)}</dd></div></div>
            </dl>
            {g.niveis.length + g.reserva > 0 && (
              <ul className="rounded-xl bg-muted p-3 text-sm" aria-label="Quem subiu de nível">
                {g.niveis.map((n) => <li key={n.nome} className="flex justify-between gap-3"><span>{n.nome}</span><strong className="text-[#a9f57e] tabular-nums">nível {n.antes} para {n.depois}</strong></li>)}
                {g.reserva > 0 && <li className="text-muted-foreground">{g.reserva === 1 ? 'Uma pessoa da reserva também subiu.' : `${g.reserva} pessoas da reserva também subiram.`}</li>}
              </ul>
            )}
            {g.itens.length + g.runas.length > 0 && (
              <div className="rounded-xl bg-muted p-3 text-sm">
                <ul className="flex flex-col gap-1.5" aria-label="Itens achados">
                  {g.itens.map((i) => <li key={i.id} className="flex items-center gap-2"><ArteItem item={i} className="size-9 rounded-md" /><strong className="flex-1" style={{ color: COR_RARIDADE[i.raridade] }}>{i.nome}</strong><span className="shrink-0 text-muted-foreground">{NOME_TIPO[i.tipo]} {NOME_RARIDADE[i.raridade].toLowerCase()}</span></li>)}
                </ul>
                {g.runas.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-3 first:mt-0" aria-label="Runas achadas">
                    {RUNAS.filter((r) => g.runas.includes(r)).map((r) => <li key={r} className="flex items-center gap-1 font-semibold"><PedraRuna runa={r} className="size-7" /> +{g.runas.filter((x) => x === r).length}</li>)}
                  </ul>
                )}
              </div>
            )}
          </div>
          <AlertDialogFooter className="sm:items-center sm:justify-between">
            <Ajuda alvo="Modo Soneca" titulo="Modo Soneca" className="self-center text-sm text-muted-foreground">{SOBRE_SONECA}</Ajuda>
            <AlertDialogAction ref={continuar} className="h-11 px-6" onClick={fechar}>Continuar</AlertDialogAction>
          </AlertDialogFooter>
        </>}
      </AlertDialogContent>
    </AlertDialog>
  )
}
