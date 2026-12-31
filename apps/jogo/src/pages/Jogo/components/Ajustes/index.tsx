import { Settings } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useAnimacao, useMenosAnimacao } from '@/utility/animacao'
import { baixarCopia } from '@/utility/copia'
import { jogadorDaAba, sair } from '@/utility/jogador'
import { lerCopia, restaurar, trocaIlegivel } from '@/utility/salvamento'
import { soar, useVolumes } from '@/utility/som'
import { textoDaPartida, useJogo } from '@/utility/hooks/Jogo/useJogo'

/** O que não é do jogo em si: quem está jogando, som, dicas, animação e o progresso em arquivo ou apagado. */
export function Ajustes() {
  const { guia, definir, recomecar } = useJogo()
  const { mudo, efeitos, musica, definir: volumes } = useVolumes()
  const menosAnimacao = useMenosAnimacao()
  const escolherAnimacao = useAnimacao((a) => a.escolher)
  const [aberto, setAberto] = useState(false)
  const [confirmando, setConfirmando] = useState(false)
  const [copia, setCopia] = useState<Awaited<ReturnType<typeof lerCopia>>>(null)
  const arquivo = useRef<HTMLInputElement>(null)
  const escolheu = async (e: ChangeEvent<HTMLInputElement>) => {
    const escolhido = e.target.files?.[0]
    // Limpa a escolha, para o mesmo arquivo poder ser aberto de novo.
    e.target.value = ''
    if (!escolhido) return
    const lida = await lerCopia(escolhido)
    if (lida) setCopia(lida)
    else toast.error('Este arquivo não é uma cópia do jogo')
  }
  return (
    <>
      <Popover open={aberto} onOpenChange={setAberto}>
        <PopoverTrigger aria-label="Ajustes" title="Ajustes" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg bg-card text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">
          <Settings className="size-5" aria-hidden />
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={8} className="flex max-h-(--available-height) w-72 flex-col gap-3 overflow-y-auto rounded-xl border-2 border-[#7a4a30] bg-[#0f2b31] p-4 text-base text-foreground shadow-lg">
          <p className="font-heading text-lg">Ajustes</p>
          <div>
            <p className="text-sm text-muted-foreground">Jogando como <strong className="text-foreground">{jogadorDaAba()}</strong></p>
            <Button variant="secondary" className="mt-1.5 h-11 w-full" onClick={sair}>Trocar de jogador</Button>
          </div>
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
          <div className="border-t border-border pt-2">
            <p className="text-sm text-muted-foreground">Leve seu progresso para outro navegador ou aparelho em um arquivo.</p>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              <Button variant="secondary" className="h-11 px-1" onClick={() => baixarCopia(textoDaPartida())}>Guardar cópia</Button>
              <Button variant="secondary" className="h-11 px-1" onClick={() => { setAberto(false); arquivo.current?.click() }}>Restaurar cópia</Button>
            </div>
          </div>
          <Button variant="ghost" className="h-11 shrink-0 text-destructive" onClick={() => { setAberto(false); setConfirmando(true) }}>Apagar progresso</Button>
        </PopoverContent>
      </Popover>
      {/* Fora do menu, que fecha enquanto a pessoa escolhe o arquivo. */}
      <input ref={arquivo} type="file" accept=".json,application/json" hidden onChange={escolheu} />
      <AlertDialog open={!!copia} onOpenChange={(abre) => !abre && setCopia(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restaurar esta cópia?</AlertDialogTitle>
            <AlertDialogDescription>O progresso atual de {jogadorDaAba()} neste navegador será trocado pelo do arquivo.{trocaIlegivel() && ' O progresso antigo que não abriu também será trocado, e não há cópia dele.'} Não dá para desfazer.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (copia) restaurar(copia); setCopia(null) }}>Restaurar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={confirmando} onOpenChange={setConfirmando}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar todo o progresso?</AlertDialogTitle>
            <AlertDialogDescription>Alunos, itens, runas e feitiços descobertos somem deste navegador. Não dá para desfazer.</AlertDialogDescription>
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
