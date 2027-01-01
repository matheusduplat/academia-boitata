import { AURAS, HEROIS, NIVEL_DA_PROVA, NIVEL_MAXIMO, nomeDoTraco, NOME_MATERIA, poderDeCombate, SOBRE_MATERIA, TRACOS, xpParaSubir, type Aluno } from '@boitata/combate'
import { Crown, Star, Zap } from 'lucide-react'
import { COR_MATERIA, COR_TEXTO_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { Ajuda } from '../Ajuda'
import { FiguraAluno } from '../FiguraAluno'

/** Topo da ficha: o aluno em um nicho do casarão, com nome, matéria, poder e nível. */
export function Capa({ aluno }: { aluno: Aluno }) {
  const cor = COR_MATERIA[aluno.materia]
  const heroi = aluno.heroi && HEROIS[aluno.heroi]
  const traco = nomeDoTraco(aluno)
  const noTopo = aluno.nivel >= NIVEL_MAXIMO
  const selo = 'rounded-md border-2 px-2 py-0.5 text-sm font-semibold no-underline'

  return (
    <header className="relative -mx-4 grid grid-cols-[46%_1fr] items-end overflow-hidden border-b-4 border-[#7a4a30] sm:grid-cols-[230px_1fr]" style={{ background: `radial-gradient(90% 120% at 22% 40%, ${cor}40, transparent 70%), linear-gradient(#10272d, #17363c)` }}>
      <div className="azulejo absolute inset-x-0 bottom-0 h-11 opacity-90" aria-hidden />
      <div className="relative flex h-[17rem] items-end justify-center">
        <div className="absolute inset-x-2 top-4 bottom-0 rounded-t-full border-[6px] border-b-0 border-[#c9b48c] sm:inset-x-4" style={{ background: `linear-gradient(#0a1a20, ${cor}55)`, boxShadow: 'inset 0 0 0 3px #7a6238, inset 0 14px 30px #0008' }} aria-hidden />
        <div className="absolute inset-x-0 bottom-0 h-4 rounded-sm bg-[#c9b48c] shadow-[inset_0_-4px_0_#8d7648]" aria-hidden />
        <div className="absolute bottom-0 left-1/2 origin-bottom -translate-x-1/2 max-sm:scale-[.74]"><FiguraAluno aluno={aluno} /></div>
      </div>
      <div className="relative flex h-full min-w-0 flex-col justify-center gap-2.5 py-4 pr-4 pb-14 pl-2 sm:pl-3">
        <div>
          <h3 className="flex items-start gap-1.5 font-heading text-2xl leading-tight sm:text-3xl">{aluno.nome}{heroi && <Star className="mt-1 size-5 shrink-0 fill-[#ffd98a] text-[#ffd98a]" role="img" aria-label={heroi.cargo} />}</h3>
          {heroi && <p className="font-semibold text-[#ffd98a]"><Ajuda alvo={`${heroi.cargo} de ${NOME_MATERIA[aluno.materia]}`} titulo={`${aluno.nome}, ${heroi.titulo.toLowerCase()}`}>{heroi.historia}</Ajuda></p>}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Ajuda alvo={<span className={`${selo} block`} style={{ color: COR_TEXTO_MATERIA[aluno.materia], borderColor: cor }}>{NOME_MATERIA[aluno.materia]}</span>} titulo={NOME_MATERIA[aluno.materia]} cor={cor} className="no-underline">{SOBRE_MATERIA[aluno.materia]}</Ajuda>
          <Ajuda alvo={<span className={`${selo} block border-border`}>{traco}</span>} titulo={traco} className="no-underline">{[TRACOS[aluno.traco].descricao, 'Cada pessoa tem um traço, que não muda.']}</Ajuda>
          {aluno.mestre && <Ajuda alvo={<span className={`${selo} flex items-center gap-1 border-[#ffe08a] text-[#ffe08a]`}><Crown className="size-4" aria-hidden /> Mestre</span>} titulo={AURAS[aluno.materia].nome} cor="#ffe08a" className="no-underline">{[AURAS[aluno.materia].descricao, 'Só vale a aura do Mestre com maior poder no grupo. Se ele cair, passa para o próximo.']}</Ajuda>}
        </div>
        <p className="flex items-center gap-1 font-heading text-3xl leading-none text-[#ffd98a] tabular-nums">
          <Zap className="size-6" aria-hidden /><Ajuda alvo={numero(poderDeCombate(aluno))} titulo="Poder de Combate" className="no-underline">Resume os atributos em um número. Sobe com nível e equipamentos.</Ajuda>
        </p>
        <div>
          <div className="mb-1 flex flex-wrap justify-between gap-x-2 text-sm">
            <Ajuda alvo={`Nível ${aluno.nivel}`} titulo="Nível" className="font-semibold">{['Sobe lutando, e todos os atributos crescem.', `No nível ${NIVEL_DA_PROVA}, pode fazer a Prova de Mestre. O máximo é ${NIVEL_MAXIMO}.`]}</Ajuda>
            <span className="text-muted-foreground tabular-nums">{noTopo ? 'Máximo' : `${numero(aluno.xp)} / ${numero(xpParaSubir(aluno.nivel))}`}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[#0a1d22]"><div className="h-full rounded-full bg-[#5cbcff]" style={{ width: `${noTopo ? 100 : (aluno.xp / xpParaSubir(aluno.nivel)) * 100}%` }} /></div>
        </div>
      </div>
    </header>
  )
}
