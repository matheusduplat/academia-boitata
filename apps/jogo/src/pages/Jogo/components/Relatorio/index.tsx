import type { Feito, Relatorio as Dados } from '@boitata/combate'
import { ChevronDown, Heart, ShieldHalf, Swords, type LucideIcon } from 'lucide-react'
import { COR_TEXTO_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { Ajuda } from '../Ajuda'

const COLUNAS: { nome: string; sobre: string; cor: string; Icone: LucideIcon; valor: (a: Feito) => number }[] = [
  { nome: 'Dano', sobre: 'Quanto cada um tirou dos inimigos.', cor: '#ff8a4c', Icone: Swords, valor: (a) => a.dano },
  { nome: 'Ajuda', sobre: 'Cura e escudo que cada um deu ao grupo.', cor: '#9be05f', Icone: Heart, valor: (a) => a.cura + a.escudo },
  { nome: 'Aguentou', sobre: 'Quanto dano cada um recebeu no lugar dos outros.', cor: '#6fb2ff', Icone: ShieldHalf, valor: (a) => a.recebido },
]

/** O que cada um fez na última luta, em três barras. */
export function Relatorio({ dados }: { dados: Dados }) {
  return (
    <details className="group rounded-lg bg-muted px-3 py-2 text-sm">
      <summary className="flex min-h-8 cursor-pointer items-center justify-between gap-2 rounded font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring">Quem mais ajudou na última luta
        <span className="flex items-center gap-1 text-[#ffd98a]"><span className="group-open:hidden">Ver</span><span className="hidden group-open:inline">Fechar</span><ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden /></span>
      </summary>
      <table className="mt-2 w-full table-fixed border-separate border-spacing-x-1.5 border-spacing-y-1">
        <thead><tr><th className="w-[27%] text-left font-normal text-muted-foreground"><span className="sr-only">Nome</span></th>
          {COLUNAS.map(({ nome, sobre, cor, Icone }) => <th key={nome} scope="col" className="text-left font-semibold" style={{ color: cor }}><Ajuda alvo={<span className="flex items-center gap-1"><Icone className="size-3.5 shrink-0 max-sm:hidden" aria-hidden />{nome}</span>} titulo={nome} cor={cor} className="no-underline">{sobre}</Ajuda></th>)}
        </tr></thead>
        <tbody>
          {dados.alunos.map((a) => (
            <tr key={a.id}>
              <th scope="row" className="truncate text-left font-semibold" style={{ color: COR_TEXTO_MATERIA[a.materia] }}>{a.nome}{a.caiu && <span className="block text-xs font-normal text-[#ff9d9d]">caiu</span>}</th>
              {COLUNAS.map(({ nome, cor, valor }) => {
                const maior = Math.max(1, ...dados.alunos.map(valor))
                const v = valor(a)
                return (
                  <td key={nome} className="relative h-7 overflow-hidden rounded bg-[#0a1d22] px-1.5 font-semibold tabular-nums">
                    <span className="absolute inset-y-0 left-0 opacity-45" style={{ width: `${(v / maior) * 100}%`, background: cor }} aria-hidden />
                    <span className="relative">{numero(v)}</span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
