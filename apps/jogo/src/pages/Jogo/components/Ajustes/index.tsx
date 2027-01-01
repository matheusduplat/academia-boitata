import { Settings } from 'lucide-react'
import { useState } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useAnimacao, useMenosAnimacao } from '@/utility/animacao'
import { contaDaAba } from '@/utility/conta'
import { jogadorDaAba, sair } from '@/utility/jogador'
import { soar, useVolumes } from '@/utility/som'
import { VERSAO } from '@/utility/versao'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { ApagarConta, ComecarDoZero, MinhaConta } from '../MinhaConta'

/** O que não é do jogo em si: quem está jogando, a conta, som, dicas, animação e apagar o progresso. */
export function Ajustes() {
  const { guia, definir, recomecar } = useJogo()
  const { mudo, efeitos, musica, definir: volumes } = useVolumes()
  const menosAnimacao = useMenosAnimacao()
  const escolherAnimacao = useAnimacao((a) => a.escolher)
  const [aberto, setAberto] = useState(false)
  const [apagando, setApagando] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  return (
    <>
      <Popover open={aberto} onOpenChange={setAberto}>
        <PopoverTrigger aria-label="Ajustes" title="Ajustes" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg bg-card text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">
          <Settings className="size-5" aria-hidden />
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={8} className="flex max-h-(--available-height) w-72 flex-col gap-3 overflow-y-auto rounded-xl border-2 border-[#7a4a30] bg-[#0f2b31] p-4 text-base text-foreground shadow-lg">
          <p className="font-heading text-lg">Ajustes</p>
          {contaDaAba() ? <MinhaConta aoApagar={() => { setAberto(false); setApagando(true) }} /> : <div>
            <p className="text-sm text-muted-foreground">Jogando como <strong className="text-foreground">{jogadorDaAba()}</strong></p>
            <Button variant="secondary" className="mt-1.5 h-11 w-full" onClick={sair}>Trocar de jogador</Button>
          </div>}
          <div className="flex flex-col gap-1 border-y border-border py-2">
            <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold">
              Som <input type="checkbox" checked={!mudo} onChange={(e) => volumes({ mudo: !e.target.checked })} className="size-5 accent-[#ff8163]" />
            </label>
            {([['Efeitos', efeitos, 'efeitos'], ['Música', musica, 'musica']] as const).map(([nome, v, k]) => (
              <label key={k} className="flex min-h-11 items-center gap-3 text-sm">
                <span className="w-14">{nome}</span>
                <input type="range" min={0} max={100} step={5} value={Math.round(v * 100)} disabled={mudo} onChange={(e) => volumes({ [k]: Number(e.target.value) / 100 })} onPointerUp={() => k === 'efeitos' && soar('ouro')} className="min-w-0 flex-1 accent-[#ff8163] disabled:opacity-40" />
              </label>
            ))}
          </div>
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold">
            Mostrar dicas <input type="checkbox" checked={guia} onChange={(e) => definir({ guia: e.target.checked })} className="size-5 accent-[#ff8163]" />
          </label>
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-semibold">
            Menos animação <input type="checkbox" checked={menosAnimacao} onChange={(e) => escolherAnimacao(e.target.checked)} className="size-5 accent-[#ff8163]" />
          </label>
          <Button variant="ghost" className="h-11 shrink-0 text-destructive" onClick={() => { setAberto(false); setConfirmando(true) }}>{contaDaAba() ? 'Começar do zero' : 'Apagar progresso'}</Button>
          <p className="text-center text-sm text-muted-foreground">{VERSAO}</p>
        </PopoverContent>
      </Popover>
      {apagando && <ApagarConta aoFechar={() => setApagando(false)} />}
      {confirmando && contaDaAba() && <ComecarDoZero aoFechar={() => setConfirmando(false)} />}
      <AlertDialog open={confirmando && !contaDaAba()} onOpenChange={setConfirmando}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar todo o progresso?</AlertDialogTitle>
            <AlertDialogDescription>Professores, alunos, itens, runas e feitiços descobertos somem deste navegador. Não dá para desfazer.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Manter</AlertDialogCancel>
            <AlertDialogAction onClick={() => { recomecar(); setConfirmando(false) }}>Apagar e recomeçar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
