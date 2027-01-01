import { HEROIS, INICIOS, NOME_MATERIA, novoJogo, type HeroiId } from '@boitata/combate'
import { Check, Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { COR_MATERIA, COR_TEXTO_MATERIA } from '@/utility/enumsAndObject/visual'
import { novaSemente, useJogo } from '@/utility/hooks/Jogo/useJogo'
import { contaDaAba } from '@/utility/conta'
import { sairDaConta } from '@/utility/hooks/Jogo/useNuvem'
import { jogadorDaAba, sair } from '@/utility/jogador'
import { tocarMusicaDa } from '@/utility/som'
import { PAPEL } from '../Jogo/components/Escola/papeis'
import { useRestaurarCopia } from '../Jogo/components/RestaurarCopia'
import { Retrato } from '../Jogo/components/Retrato'

/** Antes da primeira luta: com qual professor a academia reabre. Tocar mostra; só o botão confirma. */
export function Escolha() {
  const comecar = useJogo((s) => s.comecar)
  // Quem apagou o progresso no meio de um chefe volta à música do começo.
  useEffect(() => tocarMusicaDa(0, false), [])
  const { pedir, janela } = useRestaurarCopia()
  const [semente] = useState(novaSemente)
  const [id, setId] = useState<HeroiId>(INICIOS[0]!.id)
  // As partidas de verdade que cada escolha começaria: os alunos daqui são os que entram.
  const turmas = useMemo(() => INICIOS.map((i) => ({ ...i, alunos: novoJogo(semente, 0, i.id).alunos })), [semente])
  const { forte, alunos: [professor, ...alunos] } = turmas.find((t) => t.id === id)!
  const { nome, cargo, materia, historia } = HEROIS[id]
  const cor = COR_MATERIA[materia]

  return (
    <div className="flex min-h-dvh flex-col bg-[radial-gradient(80%_60%_at_50%_30%,#2b5f6a,transparent)]">
      <div className="azulejo h-[22px] shrink-0 border-b-4 border-[#7a4a30]" aria-hidden />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-3 px-3 pt-4 sm:px-4 sm:py-3">
        <div className="text-center">
          <h1 className="font-heading text-2xl sm:text-3xl">Quem vai ensinar com você?</h1>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">Os outros professores você encontra depois, nas Ruínas.</p>
        </div>

        <fieldset className="mx-auto grid w-full max-w-xl grid-cols-3 gap-2 sm:gap-4">
          <legend className="sr-only">Professor do começo</legend>
          {turmas.map((t) => {
            const h = HEROIS[t.id]
            const escolhido = t.id === id
            return (
              <label key={t.id} style={{ borderColor: escolhido ? '#ffe08a' : COR_MATERIA[h.materia], background: `linear-gradient(${COR_MATERIA[h.materia]}33, #12313799 65%)` }}
                className={cn('relative cursor-pointer overflow-hidden rounded-t-[2.2rem] rounded-b-lg border-2 pb-2 text-center has-focus-visible:ring-3 has-focus-visible:ring-ring', escolhido ? 'shadow-[0_0_0_2px_#ffe08a,0_0_18px_#ffe08a66]' : 'hover:brightness-110')}>
                <input type="radio" name="professor" value={t.id} checked={escolhido} onChange={() => setId(t.id)} aria-label={`${h.nome}, ${h.cargo} de ${NOME_MATERIA[h.materia]}`} className="sr-only" />
                <span className="block" aria-hidden>
                  <Retrato aluno={t.alunos[0]!} className="mx-auto aspect-square w-full" />
                  {escolhido && <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-[#ffe08a] text-[#2b1a08]"><Check className="size-4" strokeWidth={3} /></span>}
                  <span className="mt-1.5 flex min-h-[2lh] items-center justify-center px-1 text-sm leading-tight font-semibold sm:min-h-0 sm:text-lg">{h.nome}</span>
                  <span className="block text-xs font-semibold sm:text-sm" style={{ color: COR_TEXTO_MATERIA[h.materia] }}>{NOME_MATERIA[h.materia]}</span>
                </span>
              </label>
            )
          })}
        </fieldset>

        <section className="moldura flex flex-col gap-3 p-4" aria-label={`Sobre ${nome}`} aria-live="polite">
          <div>
            <h2 className="flex items-center gap-1.5 font-heading text-xl"><Star className="size-4 shrink-0 fill-[#ffd98a] text-[#ffd98a]" aria-hidden />{nome}</h2>
            <p className="text-sm font-semibold" style={{ color: COR_TEXTO_MATERIA[materia] }}>{cargo} de {NOME_MATERIA[materia]}</p>
            <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">{historia.slice(0, historia.indexOf('.') + 1)}</p>
          </div>
          <p className="rounded-lg bg-muted px-3 py-2 text-sm font-semibold sm:text-base" style={{ boxShadow: `inset 4px 0 0 ${cor}` }}>{forte}</p>
          <div>
            <h3 className="text-sm font-semibold">Alunos que vêm junto</h3>
            <ul className="mt-1.5 grid grid-cols-2 gap-2">
              {alunos.map((a) => (
                <li key={a.id} className="flex min-w-0 items-center gap-2 rounded-lg bg-muted p-1.5">
                  <span aria-hidden><Retrato aluno={a} className="size-12 shrink-0 rounded-md" /></span>
                  <span className="min-w-0 text-sm leading-tight">
                    <strong className="block truncate">{a.nome}</strong>
                    <span className="block text-xs font-semibold" style={{ color: COR_TEXTO_MATERIA[a.materia] }}>{NOME_MATERIA[a.materia]}</span>
                    <span className="block text-xs text-muted-foreground">{PAPEL[a.materia].nome}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="sticky bottom-0 -mx-3 flex flex-col items-center gap-1 bg-[#0e2429] px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:bg-transparent">
          <Button className="h-12 w-full max-w-md text-lg" onClick={() => { scrollTo(0, 0); comecar(id, semente) }}>Começar com {professor!.nome}</Button>
          <div className="flex flex-wrap justify-center gap-x-2">
            <Button variant="ghost" className="h-11 text-muted-foreground" onClick={pedir}>Já joguei antes: restaurar cópia</Button>
            <Button variant="ghost" className="h-11 max-w-full text-muted-foreground" onClick={contaDaAba() ? () => void sairDaConta() : sair}><span className="truncate">Não é {jogadorDaAba()}? {contaDaAba() ? 'Sair da conta' : 'Trocar de jogador'}</span></Button>
          </div>
          {janela}
        </div>
      </main>
    </div>
  )
}
