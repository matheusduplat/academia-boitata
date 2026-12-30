import { Settings } from 'lucide-react'
import { useState } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { jogadorAtual, sair } from '@/utility/jogador'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'

/** O que não é do jogo em si: quem está jogando, dicas e apagar o progresso. */
export function Ajustes() {
  const { guia, definir, recomecar } = useJogo()
  const [aberto, setAberto] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  return (
    <>
      <Popover open={aberto} onOpenChange={setAberto}>
        <PopoverTrigger aria-label="Ajustes" title="Ajustes" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg bg-card text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">
          <Settings className="size-5" aria-hidden />
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={8} className="flex w-72 flex-col gap-3 rounded-xl border-2 border-[#7a4a30] bg-[#0f2b31] p-4 text-base text-foreground shadow-lg">
          <p className="font-heading text-lg">Ajustes</p>
          <div>
            <p className="text-sm text-muted-foreground">Jogando como <strong className="text-foreground">{jogadorAtual()}</strong></p>
            <Button variant="secondary" className="mt-1.5 h-11 w-full" onClick={sair}>Trocar de jogador</Button>
          </div>
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold">
            Mostrar dicas <input type="checkbox" checked={guia} onChange={(e) => definir({ guia: e.target.checked })} className="size-5 accent-[#ff8163]" />
          </label>
          <Button variant="ghost" className="h-11 text-destructive" onClick={() => { setAberto(false); setConfirmando(true) }}>Apagar progresso</Button>
        </PopoverContent>
      </Popover>
      <AlertDialog open={confirmando} onOpenChange={setConfirmando}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar todo o progresso?</AlertDialogTitle>
            <AlertDialogDescription>Alunos, itens, runas e feitiços descobertos somem deste navegador. Não dá para desfazer.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Manter</AlertDialogCancel>
            <AlertDialogAction onClick={() => { recomecar(); setConfirmando(false) }}>Apagar e recomeçar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
