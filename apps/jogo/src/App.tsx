import { lazy, Suspense, useState } from 'react'
import Entrada from '@/pages/Entrada'
import { Falha } from '@/pages/Falha'
import { jogadorAtual } from '@/utility/jogador'

// O jogo só carrega com o nome escolhido, porque é ele que diz qual progresso abrir.
const Jogo = lazy(() => import('@/pages/Jogo'))

export default function App() {
  const [entrou, setEntrou] = useState(() => jogadorAtual() !== null)
  if (!entrou) return <Entrada aoEntrar={() => { scrollTo(0, 0); setEntrou(true) }} />
  return <Falha><Suspense fallback={<p className="grid min-h-dvh place-items-center font-heading text-2xl">Abrindo a academia…</p>}><Jogo /></Suspense></Falha>
}
