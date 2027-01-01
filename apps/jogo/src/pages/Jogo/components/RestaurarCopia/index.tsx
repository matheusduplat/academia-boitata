import { useRef, useState, type ChangeEvent } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { avisar } from '@/utility/avisos'
import { contaDaAba } from '@/utility/conta'
import { jogadorDaAba } from '@/utility/jogador'
import { lerCopia, restaurar, trocaIlegivel } from '@/utility/salvamento'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'

/** Restaurar uma cópia em arquivo: `pedir` abre a escolha do arquivo, e `janela` precisa ficar na tela o tempo todo. */
export function useRestaurarCopia() {
  const semPartida = useJogo((s) => s.escolhendo)
  const [copia, setCopia] = useState<Awaited<ReturnType<typeof lerCopia>>>(null)
  const arquivo = useRef<HTMLInputElement>(null)
  const escolheu = async (e: ChangeEvent<HTMLInputElement>) => {
    const escolhido = e.target.files?.[0]
    // Limpa a escolha, para o mesmo arquivo poder ser aberto de novo.
    e.target.value = ''
    if (!escolhido) return
    const lida = await lerCopia(escolhido)
    if (lida) setCopia(lida)
    else avisar.erro('Este arquivo não é uma cópia do jogo', semPartida ? { alto: true } : undefined)
  }
  const janela = (
    <>
      <input ref={arquivo} type="file" accept=".json,application/json" hidden onChange={escolheu} />
      <AlertDialog open={!!copia} onOpenChange={(abre) => !abre && setCopia(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restaurar esta cópia?</AlertDialogTitle>
            <AlertDialogDescription>
              {semPartida ? `${jogadorDaAba()} continua de onde a cópia parou.` : `O progresso atual de ${jogadorDaAba()} ${contaDaAba() ? 'na conta' : 'neste navegador'} será trocado pelo do arquivo.`}
              {trocaIlegivel() && ' O progresso antigo que não abriu também será trocado, e não há cópia dele.'}
              {(!semPartida || trocaIlegivel()) && ' Não dá para desfazer.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (copia) restaurar(copia); setCopia(null) }}>Restaurar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
  return { pedir: () => arquivo.current?.click(), janela }
}
