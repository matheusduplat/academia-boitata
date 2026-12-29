import { custoRecrutar, MATERIAS, MAXIMO_ALUNOS, NOME_MATERIA, recrutar, type Materia } from '@boitata/combate'
import { useState } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { COR_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'

const PAPEL: Record<Materia, string> = {
  runas: 'Aguenta os golpes e protege com escudos.',
  elementos: 'Causa muito dano, mas é frágil.',
  alquimia: 'Cura o grupo e resiste à corrupção.',
}

export function Escola() {
  const { jogo, guia, aplicar, definir, recomecar } = useJogo()
  const [confirmando, setConfirmando] = useState(false)
  const cheia = jogo.alunos.length >= MAXIMO_ALUNOS
  const custo = custoRecrutar(jogo)
  return (
    <div className="flex flex-col gap-3">
      <section className="moldura p-4">
        <h3 className="font-heading text-xl">Matricular aluno</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {cheia ? 'A escola está cheia.' : <>Custa <strong className="text-foreground">{numero(custo)} de ouro</strong>. O grupo leva até 4 alunos.</>}
        </p>
        {!cheia && (
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {MATERIAS.map((m) => (
              <li key={m} className="flex items-center justify-between gap-3 rounded-lg bg-muted p-3">
                <p className="text-sm"><strong style={{ color: COR_MATERIA[m] }}>{NOME_MATERIA[m]}</strong><br />{PAPEL[m]}</p>
                <Button variant="secondary" className="h-10" disabled={jogo.ouro < custo} onClick={() => aplicar((e) => recrutar(e, m))}>Matricular</Button>
              </li>
            ))}
          </ul>
        )}
      </section>
      {!guia && <Button variant="ghost" className="h-10 self-start" onClick={() => definir({ guia: true })}>Voltar a mostrar dicas</Button>}
      <AlertDialog open={confirmando} onOpenChange={setConfirmando}>
        <AlertDialogTrigger render={<Button variant="ghost" className="h-10 self-start text-muted-foreground" />}>Apagar progresso</AlertDialogTrigger>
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
    </div>
  )
}
