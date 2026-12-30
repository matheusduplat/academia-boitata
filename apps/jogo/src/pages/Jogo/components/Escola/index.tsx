import { ANDAR_DA_MATERIA, comprarRuna, CONSTRUCOES, construir, custoConstrucao, custoRecrutar, custoRuna, materiaLiberada, MATERIAS, MAXIMO_ALUNOS, NIVEL_MAXIMO_CONSTRUCAO, NOME_MATERIA, NOME_RUNA, recrutar, runaDisponivel, RUNAS, SOBRE_MATERIA, SOBRE_RUNA, type Construcao, type Materia } from '@boitata/combate'
import { BookOpen, FlaskConical, HeartPulse } from 'lucide-react'
import { useState } from 'react'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { COR_ELEMENTO, COR_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { jogadorAtual, sair } from '@/utility/jogador'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'
import { IconeRuna } from '../Runa'

const PAPEL: Record<Materia, string> = {
  runas: 'Aguenta os golpes e protege com escudos.',
  elementos: 'Causa muito dano, mas é frágil.',
  alquimia: 'Cura o grupo e resiste à corrupção.',
  invocacao: 'Traz uma criatura que luta junto.',
  ilusao: 'Engana os inimigos e acha mais itens e runas.',
}

const PREDIOS = [['biblioteca', BookOpen], ['laboratorio', FlaskConical], ['enfermaria', HeartPulse]] satisfies [Construcao, typeof BookOpen][]

export function Escola() {
  const { jogo, guia, aplicar, definir, recomecar } = useJogo()
  const [confirmando, setConfirmando] = useState(false)
  const cheia = jogo.alunos.length >= MAXIMO_ALUNOS
  const custo = custoRecrutar(jogo)
  return (
    <div className="flex flex-col gap-4">
      <section className="moldura p-4">
        <h3 className="font-heading text-xl">Matricular aluno</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {cheia ? 'A escola está cheia.' : <>Custa <strong className="text-foreground">{numero(custo)} de ouro</strong>. O grupo leva até 4 alunos.</>}
        </p>
        {!cheia && (
          <ul className="mt-4 grid gap-4 md:grid-cols-3">
            {MATERIAS.map((m) => (
              <li key={m} className="flex items-center justify-between gap-3 rounded-lg bg-muted p-3">
                <p className="text-sm"><strong style={{ color: COR_MATERIA[m] }}><Ajuda alvo={NOME_MATERIA[m]} titulo={NOME_MATERIA[m]} cor={COR_MATERIA[m]}>{SOBRE_MATERIA[m]}</Ajuda></strong><br />{PAPEL[m]}</p>
                <Button variant="secondary" className="h-10" disabled={jogo.ouro < custo || !materiaLiberada(jogo, m)} onClick={() => aplicar((e) => recrutar(e, m))}>{materiaLiberada(jogo, m) ? 'Matricular' : `Vença o andar ${ANDAR_DA_MATERIA[m]}`}</Button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="moldura p-4">
        <h3 className="font-heading text-xl">Construções</h3>
        <p className="mt-1 text-sm text-muted-foreground">Bônus permanentes para todas as expedições.</p>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {PREDIOS.map(([c, Icone]) => {
            const nivel = jogo.construcoes[c]
            const preco = custoConstrucao(jogo, c)
            const { nome, efeito } = CONSTRUCOES[c]
            return (
              <li key={c} className="flex flex-col gap-3 rounded-lg bg-muted p-3">
                <div className="flex items-center gap-3">
                  <Icone className="size-7 shrink-0 text-[#ffd98a]" aria-hidden />
                  <div>
                    <strong>{nome}</strong>
                    <p className="flex gap-1 pt-1" role="img" aria-label={`Nível ${nivel} de ${NIVEL_MAXIMO_CONSTRUCAO}`}>
                      {Array.from({ length: NIVEL_MAXIMO_CONSTRUCAO }, (_, i) => <span key={i} className={`h-2 w-5 rounded-full ${i < nivel ? 'bg-[#ffd98a]' : 'bg-background'}`} />)}
                    </p>
                  </div>
                </div>
                <p className="flex-1 text-sm">
                  {nivel > 0 ? `${efeito(nivel)}.` : 'Sem bônus por enquanto.'}
                  {preco !== null && <span className="block text-muted-foreground">Próximo nível: {efeito(nivel + 1).toLowerCase()}.</span>}
                </p>
                {preco === null ? <p className="grid h-10 place-items-center text-sm font-semibold text-[#ffd98a]">No nível máximo</p> : (
                  <Button className="h-10" variant="secondary" disabled={jogo.ouro < preco} onClick={() => aplicar((e) => construir(e, c))}>{nivel ? 'Ampliar' : 'Construir'}, {numero(preco)} de ouro</Button>
                )}
              </li>
            )
          })}
        </ul>
      </section>
      <section className="moldura p-4">
        <h3 className="font-heading text-xl">Loja de runas</h3>
        <p className="mt-1 text-sm text-muted-foreground">Para completar o feitiço que você quer testar. O preço sobe um pouco a cada compra.</p>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {RUNAS.map((r) => {
            const aberta = runaDisponivel(jogo, r)
            return (
              <li key={r} className="flex flex-col items-center gap-2 rounded-lg bg-muted p-3 text-center text-sm">
                <IconeRuna runa={r} className="size-8" />
                <span><strong><Ajuda alvo={NOME_RUNA[r]} titulo={`Runa de ${NOME_RUNA[r]}`} cor={COR_ELEMENTO[r]}>{SOBRE_RUNA[r]}</Ajuda></strong><br /><span className="text-muted-foreground">Guardadas: {jogo.runas[r]}</span></span>
                <Button className="h-10 w-full" variant="secondary" disabled={!aberta || jogo.ouro < custoRuna(jogo, r)} onClick={() => aplicar((e) => comprarRuna(e, r))}>{aberta ? `${numero(custoRuna(jogo, r))} de ouro` : 'Vença o andar 4'}</Button>
              </li>
            )
          })}
        </ul>
      </section>
      {!guia && <Button variant="ghost" className="h-10 self-start" onClick={() => definir({ guia: true })}>Voltar a mostrar dicas</Button>}
      <Button variant="ghost" className="h-10 self-start" onClick={sair}>Jogando como {jogadorAtual()}. Trocar de jogador</Button>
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
