import { useEffect, useLayoutEffect } from 'react'
import horizontal from '@/assets/marca/horizontal.svg'
import { Escolha } from '@/pages/Escolha'
import { OutraAba } from '@/pages/OutraAba'
import { menosAnimacao } from '@/utility/animacao'
import { numero } from '@/utility/enumsAndObject/visual'
import { useExpedicao } from '@/utility/hooks/Jogo/useExpedicao'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { useEnvioParaConta, useNuvem } from '@/utility/hooks/Jogo/useNuvem'
import { useMetas } from '@/utility/hooks/Jogo/useMetas'
import { usePresenca } from '@/utility/hooks/Jogo/usePresenca'
import { useOutraAba } from '@/utility/salvamento'
import { Ajuda } from './components/Ajuda'
import { Ajustes } from './components/Ajustes'
import { Controles } from './components/Controles'
import { PainelDoGrupo } from './components/PainelDoGrupo'
import { Escola } from './components/Escola'
import { Grimorio } from './components/Grimorio'
import { Guia } from './components/Guia'
import { Alunos } from './components/Alunos'
import { Mapa } from './components/Mapa'
import { Mochila } from './components/Mochila'
import { Moeda } from './components/Moeda'
import { Navegacao } from './components/Navegacao'
import { Palco } from './components/Palco'
import { SOBRE_SONECA, Soneca } from './components/Soneca'

function Batalha() {
  return (
    <div className="flex flex-col gap-4">
      <PainelDoGrupo />
      <Guia />
      <Controles />
      <Mapa />
    </div>
  )
}

const TELAS = { batalha: Batalha, alunos: Alunos, mochila: Mochila, grimorio: Grimorio, escola: Escola }

/** Com o mesmo progresso aberto em outra aba, ou antes de escolher o professor, o jogo sai da tela inteiro, e nada dele roda por trás. */
export default function Jogo() {
  const { aberta } = useOutraAba()
  const escolhendo = useJogo((s) => s.escolhendo)
  const outroAparelho = useNuvem((s) => s.outroAparelho)
  useEnvioParaConta()
  return aberta || outroAparelho ? <OutraAba aparelho={outroAparelho} /> : escolhendo ? <Escolha /> : <Partida />
}

function Partida() {
  usePresenca()
  useMetas()
  const { terminouLuta } = useExpedicao()
  const { jogo, aba } = useJogo()
  const Tela = TELAS[aba]
  // Cada tela abre do começo; quem precisa de outro ponto rola depois.
  useLayoutEffect(() => { scrollTo(0, 0) }, [aba])
  // A prova é pedida lá embaixo, na ficha; a tela sobe para a pessoa assistir.
  const emProva = !!jogo.prova
  useEffect(() => { if (emProva) scrollTo({ top: 0, behavior: menosAnimacao() ? 'auto' : 'smooth' }) }, [emProva])

  return (
    <>
      <div className="azulejo h-[22px] border-b-4 border-[#7a4a30]" aria-hidden />
      <div className="mx-auto flex max-w-[1180px] flex-col gap-4 px-4 pt-3 pb-24 lg:pb-8">
        <header className="flex items-center justify-between gap-2 sm:gap-4">
          <h1 className="shrink-0"><img src={horizontal} alt="Academia Boitatá" width={720} height={290} className="h-12 w-auto sm:h-16" /></h1>
          <Navegacao />
          <div className="flex items-center gap-2">
          <Ajuda titulo="Ouro" cor="#ffd98a" className="rounded-lg no-underline"
            alvo={<span className="flex items-center gap-1.5 rounded-lg bg-card px-3 py-2 text-lg font-bold tabular-nums"><Moeda rotulo="Ouro" /> {numero(jogo.ouro)}</span>}>
            {['Vem das lutas. Use para melhorar equipamentos, matricular alunos, construir e comprar runas.', ...SOBRE_SONECA]}
          </Ajuda>
          <Ajustes />
          </div>
        </header>
        <Palco aoTerminar={terminouLuta} />
        <main><Tela /></main>
      </div>

      <Soneca />
    </>
  )
}
