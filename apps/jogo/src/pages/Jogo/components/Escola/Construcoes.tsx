import { CONSTRUCOES, construir, custoConstrucao, NIVEL_MAXIMO_CONSTRUCAO, type Construcao } from '@boitata/combate'
import { ArrowRight } from 'lucide-react'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'
import { ArtePredio } from './ArtePredio'
import { Preco } from './Preco'

export const PREDIOS: Construcao[] = ['biblioteca', 'laboratorio', 'enfermaria']

/** Melhorias permanentes: o que cada prédio faz, o que já rende e o que o próximo nível traz. */
export function Construcoes() {
  const { jogo, aplicar } = useJogo()
  return (
    <section className="moldura p-4" aria-label="Obras">
      <h3 className="font-heading text-xl">Obras</h3>
      <p className="mt-1 max-w-[70ch] text-sm text-muted-foreground">Cada prédio dá um bônus que vale para alunos e professores, para sempre.</p>
      <ul className="mt-4 grid gap-3 md:grid-cols-3">
        {PREDIOS.map((c) => {
          const nivel = jogo.construcoes[c]
          const custo = custoConstrucao(jogo, c)
          const { nome, resumo, sobre, medida, valor } = CONSTRUCOES[c]
          return (
            <li key={c} className="flex overflow-hidden rounded-xl border-2 border-border bg-muted md:flex-col">
              <div className="flex w-28 shrink-0 items-center bg-[linear-gradient(#17324a,#2f6b7a)] px-1.5 pb-2 md:w-full md:px-3 md:pt-3 md:pb-0"><ArtePredio qual={c} pronto={nivel > 0} /></div>
              <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 pb-2">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <strong className="text-lg"><Ajuda alvo={nome} titulo={nome}>{sobre}</Ajuda></strong>
                  <p className="flex gap-1" role="img" aria-label={`Nível ${nivel} de ${NIVEL_MAXIMO_CONSTRUCAO}`}>
                    {Array.from({ length: NIVEL_MAXIMO_CONSTRUCAO }, (_, i) => <span key={i} className={`h-2 w-4 rounded-full ${i < nivel ? 'bg-[#ffd98a]' : 'bg-background'}`} />)}
                  </p>
                </div>
                <p className="flex-1 text-sm leading-snug">{resumo}</p>
                <div className="rounded-lg bg-background px-3 py-1.5 text-sm">
                  <p className="text-muted-foreground">{medida}</p>
                  <p className="flex items-center gap-2 text-base font-bold tabular-nums">
                    <span>{nivel ? valor(nivel) : 'Nenhum'}</span>
                    {custo !== null && <><ArrowRight className="size-4 text-muted-foreground" role="img" aria-label="passa para" /><span className="text-[#a9f57e]">{valor(nivel + 1)}</span></>}
                  </p>
                </div>
                {custo === null ? <p className="grid min-h-11 place-items-center text-sm font-semibold text-[#ffd98a]">No nível máximo</p>
                  : <Preco acao={nivel ? 'Ampliar' : 'Construir'} custo={custo} rotulo={`${nivel ? 'Ampliar' : 'Construir'} ${nome}`} aoComprar={() => aplicar((e) => construir(e, c))} />}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
