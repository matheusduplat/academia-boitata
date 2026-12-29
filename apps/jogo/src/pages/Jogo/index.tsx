import { RUINA } from '@boitata/combate'
import { Coins } from 'lucide-react'
import {
  AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { duracao, numero } from '@/utility/enumsAndObject/visual'
import { useExpedicao } from '@/utility/hooks/Jogo/useExpedicao'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { usePresenca } from '@/utility/hooks/Jogo/usePresenca'
import { Controles } from './components/Controles'
import { Equipe } from './components/Equipe'
import { Escola } from './components/Escola'
import { Grimorio } from './components/Grimorio'
import { Guia } from './components/Guia'
import { Grupo } from './components/Grupo'
import { Mapa } from './components/Mapa'
import { Metas } from './components/Metas'
import { Mochila } from './components/Mochila'
import { Navegacao } from './components/Navegacao'
import { Palco } from './components/Palco'

function Batalha() {
  return (
    <div className="flex flex-col gap-4">
      <Guia />
      <Controles />
      <Metas />
      <Equipe />
      <Mapa />
    </div>
  )
}

const TELAS = { batalha: Batalha, alunos: Grupo, mochila: Mochila, grimorio: Grimorio, escola: Escola }

export default function Jogo() {
  usePresenca()
  const { terminouLuta } = useExpedicao()
  const { jogo, ganhoOffline, aba, definir } = useJogo()
  const Tela = TELAS[aba]

  return (
    <>
      <div className="azulejo h-[22px] border-b-4 border-[#7a4a30]" aria-hidden />
      <div className="mx-auto flex max-w-[1180px] flex-col gap-4 px-4 pt-3 pb-24 lg:pb-8">
        <header className="flex items-center justify-between gap-6">
          <h1 className="font-heading text-2xl leading-none whitespace-nowrap sm:text-3xl">Academia Boitatá</h1>
          <Navegacao />
          <span className="flex items-center gap-1.5 rounded-lg bg-card px-3 py-2 text-lg font-bold tabular-nums" aria-label={`${numero(jogo.ouro)} de ouro`}>
            <Coins className="size-5 text-[#ffd98a]" aria-hidden /> {numero(jogo.ouro)}
          </span>
        </header>
        <Palco aoTerminar={terminouLuta} />
        <main><Tela /></main>
      </div>

      <AlertDialog open={!!ganhoOffline} onOpenChange={(aberto) => !aberto && definir({ ganhoOffline: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>O grupo treinou sem você</AlertDialogTitle>
            <AlertDialogDescription>
              {ganhoOffline && `Em ${duracao(ganhoOffline.segundos)}, repetiu o andar ${ganhoOffline.andar} de ${RUINA.nome} e trouxe ${numero(ganhoOffline.ouro)} de ouro e ${numero(ganhoOffline.xp)} de experiência para cada aluno.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => definir({ ganhoOffline: null })}>Continuar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
