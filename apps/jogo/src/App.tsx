import { lazy, Suspense, useState } from 'react'
import mascote from '@/assets/marca/mascote.svg'
import Entrada from '@/pages/Entrada'
import { Falha } from '@/pages/Falha'
import { TEM_CONTAS } from '@/utility/conta'
import { jogadorDaAba } from '@/utility/jogador'

// O jogo só carrega com o nome escolhido, porque é ele que diz qual progresso abrir.
const Jogo = lazy(() => import('@/pages/Jogo'))

const Conta = lazy(() => import('@/pages/Conta'))

function Abrindo() {
  return <p className="flex min-h-dvh flex-col items-center justify-center gap-4 font-heading text-2xl"><img src={mascote} alt="" className="h-32 w-auto animate-bounce" />Abrindo a academia…</p>
}

export default function App() {
  return <Falha><Suspense fallback={<Abrindo />}>{TEM_CONTAS ? <Conta jogo={<Jogo />} abrindo={<Abrindo />} /> : <ComNome />}</Suspense></Falha>
}

/** Sem servidor, não há contas: a pessoa só diz o nome. */
function ComNome() {
  const [entrou, setEntrou] = useState(() => jogadorDaAba() !== null)
  if (!entrou) return <Entrada aoEntrar={() => { scrollTo(0, 0); setEntrou(true) }} />
  return <Jogo />
}
