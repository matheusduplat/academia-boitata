import { lazy, Suspense, useState } from 'react'
import mascote from '@/assets/marca/mascote.svg'
import Entrada from '@/pages/Entrada'
import { Falha } from '@/pages/Falha'
import { jogadorAtual } from '@/utility/jogador'

// O jogo só carrega com o nome escolhido, porque é ele que diz qual progresso abrir.
const Jogo = lazy(() => import('@/pages/Jogo'))

export default function App() {
  const [entrou, setEntrou] = useState(() => jogadorAtual() !== null)
  if (!entrou) return <Entrada aoEntrar={() => { scrollTo(0, 0); setEntrou(true) }} />
  return <Falha><Suspense fallback={<p className="flex min-h-dvh flex-col items-center justify-center gap-4 font-heading text-2xl"><img src={mascote} alt="" className="h-32 w-auto animate-bounce" />Abrindo a academia…</p>}><Jogo /></Suspense></Falha>
}
