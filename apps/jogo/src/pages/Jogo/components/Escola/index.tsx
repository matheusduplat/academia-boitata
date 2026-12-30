import { useState } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { jogadorAtual, sair } from '@/utility/jogador'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Construcoes } from './Construcoes'
import { LojaDeRunas } from './LojaDeRunas'
import { Matricula } from './Matricula'

export function Escola() {
  const { guia, definir, recomecar } = useJogo()
  const [confirmando, setConfirmando] = useState(false)
  return (
    <div className="flex flex-col gap-4">
      <Matricula />
      <Construcoes />
      <LojaDeRunas />
      {!guia && <Button variant="ghost" className="h-10 self-start" onClick={() => definir({ guia: true })}>Voltar a mostrar dicas</Button>}
      <Button variant="ghost" className="h-10 self-start" onClick={sair}>Jogando como {jogadorAtual()}. Trocar de jogador</Button>
      <AlertDialog open={confirmando} onOpenChange={setConfirmando}>
        <AlertDialogTrigger render={<Button variant="ghost" className="h-10 self-start text-muted-foreground" />}>Apagar progresso</AlertDialogTrigger>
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
    </div>
  )
}
