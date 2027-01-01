import { explicarFeitico, feiticoDasRunas, FEITICOS, grupoAtual, melhorMateriaPara, NOME_MATERIA, NOME_RUNA, RUNAS, runasQueFaltam, usarFeitico, type Aluno, type Feitico, type Runa } from '@boitata/combate'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { avisar } from '@/utility/avisos'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { useTelaLarga } from '@/utility/hooks/useTelaLarga'
import { ArteFeitico } from '../ArteFeitico'
import { Retrato } from '../Retrato'
import { IconeRuna } from '../Runa'

const receita = (f: Feitico) => f.id.split('+') as Runa[]
const PAPEL = 'bg-[linear-gradient(100deg,#f3e3bd,#ead5a4)] text-[#2b1a08]'

function Receita({ runas }: { runas: (Runa | null)[] }) {
  return <span className="flex gap-1">{runas.map((r, i) => <span key={i} className="grid size-7 place-items-center rounded-md bg-[#10272d] text-sm font-bold text-[#f3e3bd]">{r ? <IconeRuna runa={r} className="size-4" /> : <span role="img" aria-label="runa a descobrir">?</span>}</span>)}</span>
}

/** Página do feitiço escolhido: o que faz e quem vai usar. */
function Pagina({ feitico: f }: { feitico: Feitico }) {
  const { jogo, aplicar, definir } = useJogo()
  const ideal = melhorMateriaPara(f)
  const usar = (a: Aluno) => {
    aplicar((e) => usarFeitico(e, a.id, f.id))
    avisar.certo(`${a.nome} agora usa ${f.nome}.`, { icone: 'magia', description: jogo.expedicao?.fase === 'lutando' ? 'Vale a partir da próxima luta.' : undefined })
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <ArteFeitico feitico={f} className="size-20" />
        <div className="min-w-0"><h3 className="font-heading text-2xl leading-tight">{f.nome}</h3><div className="mt-1.5"><Receita runas={receita(f)} /></div></div>
      </div>
      <ul className="flex flex-col gap-0.5 text-sm">{explicarFeitico(f).map((x) => <li key={x}>{x}</li>)}</ul>
      <div>
        <p className="font-semibold">Quem vai usar?</p>
        <p className="mb-2 text-sm text-[#6b4a22]">Rende mais com quem é de {NOME_MATERIA[ideal]}.</p>
        <ul className="flex flex-col gap-1.5">
          {grupoAtual(jogo).map((a) => {
            const faltam = runasQueFaltam(jogo, a.id, f.id)
            const usando = feiticoDasRunas(a.runas)?.feitico.id === f.id
            return (
              <li key={a.id} className="flex items-center gap-2.5 rounded-lg bg-[#2b1a0814] p-1.5 pr-2">
                <Retrato aluno={a} className="size-10 shrink-0 rounded-md" />
                <p className="min-w-0 flex-1 leading-tight"><strong className="block truncate">{a.nome}</strong><span className="text-sm text-[#6b4a22]">{NOME_MATERIA[a.materia]}{a.materia === ideal && ', ideal'}</span></p>
                {usando ? <span className="px-2 text-sm font-semibold text-[#2f6b2a]">Já usa</span>
                  : faltam.length ? <Button variant="secondary" className="h-10 px-3" onClick={() => definir({ aba: 'escola', abaDaEscola: 'loja' })} aria-label={`Falta ${faltam.map((r) => NOME_RUNA[r]).join(' e ')} para ${a.nome}. Ir à loja`}>Falta {faltam.map((r, i) => <IconeRuna key={i} runa={r} className="size-4" />)}</Button>
                    : <Button className="h-10 px-4" aria-label={`${a.nome} usa ${f.nome}`} onClick={() => usar(a)}>Usar</Button>}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

const Runas = ({ runas }: { runas: Runa[] }) => runas.map((r) => <span key={r} className="flex items-center gap-1 rounded-md bg-[#10272d] px-1.5 py-1 text-sm font-semibold text-[#f3e3bd]"><IconeRuna runa={r} className="size-4" /> {NOME_RUNA[r]}</span>)

/** O que falta, por quantidade de runas: diz quais servem no lugar do "?", sem contar que feitiço sai. */
function PorDescobrir({ ocultos }: { ocultos: Feitico[] }) {
  const [uma, duas, tres] = [1, 2, 3].map((n) => ocultos.map(receita).filter((r) => r.length === n)) as [Runa[][], Runa[][], Runa[][]]
  const titulo = 'mt-3 text-sm font-semibold'
  const linha = 'flex flex-wrap items-center gap-1.5 rounded-lg border-2 border-dashed border-[#b8965a] p-1.5'
  return (
    <div aria-label="Feitiços a descobrir" role="group">
      {duas.length > 0 && <>
        <h3 className={titulo}>Com duas runas</h3>
        <p className="mb-1.5 text-sm text-[#6b4a22]">No lugar do “?”, serve qualquer uma das que aparecem ao lado.</p>
        <ul className="flex flex-col gap-1.5">
          {RUNAS.filter((r) => duas.some((d) => d[0] === r)).map((r) => (
            <li key={r} className={linha}><Receita runas={[r, null]} /><span className="text-sm text-[#6b4a22]">complete com</span><Runas runas={duas.filter((d) => d[0] === r).map((d) => d[1]!)} /></li>
          ))}
        </ul>
      </>}
      {tres.length > 0 && <>
        <h3 className={titulo}>Com três runas</h3>
        <p className="mb-1.5 text-sm text-[#6b4a22]">São as mais fortes. Só uma aparece; as outras duas são com você.</p>
        <ul className="flex flex-wrap gap-1.5">{tres.map((r) => <li key={r.join()} className={linha}><Receita runas={[r[0]!, null, null]} /></li>)}</ul>
      </>}
      {/* Só o nome, sem o desenho: desenhadas aqui, pareceriam runas que o jogador não tem. */}
      {uma.length > 0 && <>
        <h3 className={titulo}>Com uma runa sozinha</h3>
        <div className="mt-1.5 flex items-center gap-2.5 rounded-lg border-2 border-dashed border-[#b8965a] p-1.5">
          <span className="flex gap-1" aria-hidden><Receita runas={[null]} />{[1, 2].map((i) => <span key={i} className="size-7 rounded-md border-2 border-dashed border-[#b8965a]" />)}</span>
          <p className="min-w-0 flex-1 text-sm text-[#6b4a22]">Encaixe uma runa só e deixe os outros espaços vazios. Você ainda não testou assim: {uma.map((r) => NOME_RUNA[r[0]!]).join(', ')}.</p>
        </div>
      </>}
    </div>
  )
}

/** Um livro aberto: à esquerda os feitiços, à direita a página do escolhido. No celular, a página abre logo abaixo dele. */
export function Grimorio() {
  const { descobertos } = useJogo((s) => s.jogo)
  const larga = useTelaLarga()
  const conhecidos = FEITICOS.filter((f) => descobertos.includes(f.id))
  const ocultos = FEITICOS.filter((f) => !descobertos.includes(f.id))
  const [escolhido, setEscolhido] = useState<string | null>(null)
  const aberto = conhecidos.find((f) => f.id === escolhido) ?? (larga ? conhecidos[0] : undefined)

  return (
    <section className="moldura p-2 sm:p-3" aria-label="Grimório">
      <div className={cn('grid rounded-lg lg:grid-cols-2', PAPEL)}>
        <div className="p-4 lg:border-r lg:border-[#b8965a] lg:shadow-[inset_-18px_0_18px_-18px_#2b1a0866]">
          <h2 className="font-heading text-xl">Feitiços <span className="text-[#8a6a3a]">{conhecidos.length} de {FEITICOS.length}</span></h2>
          <p className="mt-0.5 mb-3 text-sm text-[#6b4a22]">Toque em um para ver o que faz e escolher quem usa.</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {conhecidos.map((f) => {
              const ativo = f.id === aberto?.id
              return (
                <li key={f.id} className={cn(ativo && !larga && 'sm:col-span-2')}>
                  <button type="button" aria-expanded={ativo} onClick={() => setEscolhido(ativo && !larga ? null : f.id)}
                    className={cn('flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-2 border-transparent p-1.5 text-left outline-none hover:bg-[#2b1a0814] focus-visible:ring-3 focus-visible:ring-[#c4502f]', ativo && 'border-[#c4502f] bg-[#fff6df]')}>
                    <ArteFeitico feitico={f} />
                    <span className="min-w-0"><strong className="block leading-tight">{f.nome}</strong><span className="mt-0.5 block text-sm leading-snug text-[#6b4a22]">{f.descricao}</span></span>
                  </button>
                  {ativo && !larga && <div className="mt-1 mb-2 rounded-lg bg-[#fff6df] p-3"><Pagina feitico={f} /></div>}
                </li>
              )
            })}
          </ul>
          {ocultos.length > 0 && (
            <div className="mt-4 border-t border-[#b8965a] pt-3">
              <p className="text-sm"><strong className="block text-base">Faltam {ocultos.length} feitiços</strong> <span className="text-[#6b4a22]">Para descobrir, encaixe as runas na ficha de alguém. A ordem não importa.</span></p>
              <PorDescobrir ocultos={ocultos} />
            </div>
          )}
        </div>
        {larga && aberto && <div className="p-5 shadow-[inset_18px_0_18px_-18px_#2b1a0866]"><div className="sticky top-4"><Pagina feitico={aberto} /></div></div>}
      </div>
    </section>
  )
}
