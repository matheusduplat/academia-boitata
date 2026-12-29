import { auraDoGrupo, avancar, grupoAtual, iniciarExpedicao, recuar, type Taticas } from '@boitata/combate'
import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import { Switch } from '@/components/ui/switch'
import { COR_MATERIA, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Previa } from '../Previa'
import { Relatorio } from '../Relatorio'

function Chave({ campo, rotulo }: { campo: 'avancarSozinho' | 'repetirExpedicao' | 'recuarSeAlguemCair'; rotulo: string }) {
  const id = useId()
  const { jogo, aplicar } = useJogo()
  return (
    <div className="flex min-h-10 items-center justify-between gap-3">
      <label htmlFor={id}>{rotulo}</label>
      <Switch id={id} checked={jogo.taticas[campo]} onCheckedChange={(v) => aplicar((e) => ({ ...e, taticas: { ...e.taticas, [campo]: v } }))} />
    </div>
  )
}

function Faixa({ campo, rotulo }: { campo: keyof Pick<Taticas, 'recuarComVidaAbaixoDe' | 'curarAbaixoDe'>; rotulo: string }) {
  const { jogo, aplicar } = useJogo()
  const valor = jogo.taticas[campo]
  return (
    <div className="flex flex-col gap-2 py-1">
      <div className="flex justify-between gap-3"><span>{rotulo}</span><strong className="tabular-nums">{valor}%</strong></div>
      <Slider aria-label={rotulo} min={0} max={100} step={5} value={[valor]}
        onValueChange={(v) => aplicar((e) => ({ ...e, taticas: { ...e.taticas, [campo]: Array.isArray(v) ? v[0] : v } }))} />
    </div>
  )
}

export function Controles() {
  const { jogo, andarEscolhido, recuarDepois, aplicar, definir } = useJogo()
  const { expedicao: x, prova, relatorio } = jogo
  const grupo = grupoAtual(jogo)
  const aura = auraDoGrupo(x?.grupo ?? grupo)
  const inicio = andarEscolhido ?? jogo.parada

  return (
    <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <section className="flex flex-col justify-between gap-4 moldura p-4" aria-label="Expedição">
        {prova ? (
          <p className="text-muted-foreground">{prova.aluno.nome} enfrenta a prova sem ajuda. Se passar, vira Mestre.</p>
        ) : x ? (
          <>
            <div>
              <h3 className="font-heading text-xl">Na bolsa</h3>
              <p className="mt-1 text-muted-foreground">
                <strong className="text-foreground">{numero(x.bolsa.ouro)} de ouro</strong>, {x.bolsa.itens.length} {x.bolsa.itens.length === 1 ? 'item' : 'itens'} e {x.bolsa.runas.length} {x.bolsa.runas.length === 1 ? 'runa' : 'runas'}. Se todos caírem, metade do ouro fica no porão.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {x.fase === 'decisao' && !jogo.taticas.avancarSozinho && (
                <Button className="h-11 px-5 text-base" onClick={() => aplicar(avancar)}>Descer ao andar {x.andar + 1}</Button>
              )}
              <Button variant="secondary" className="h-11 px-5 text-base" aria-pressed={recuarDepois}
                onClick={() => (x.fase === 'decisao' ? aplicar(recuar) : definir({ recuarDepois: !recuarDepois }))}>
                {x.fase === 'decisao' ? 'Recuar com a bolsa' : recuarDepois ? 'Vai recuar após a luta (cancelar)' : 'Recuar após esta luta'}
              </Button>
            </div>
          </>
        ) : (
          <>
            {relatorio ? (
              <Relatorio relatorio={relatorio} />
            ) : (
              <div>
                <h3 className="font-heading text-xl">Pronto para descer?</h3>
                <p className="mt-1 text-muted-foreground">O grupo luta sozinho. Você escolhe os feitiços, os equipamentos e a hora de voltar.</p>
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Button className={cn('h-12 px-6 text-lg', jogo.maiorAndar === 0 && 'motion-safe:animate-pulse')} onClick={() => aplicar((e) => iniciarExpedicao(e, inicio))}>
                {inicio === jogo.parada && inicio > 1 ? `Continuar do andar ${inicio}` : `Descer do andar ${inicio}`}
              </Button>
              {jogo.maiorAndar > 0 && <p className="basis-full text-sm text-muted-foreground">Para começar de outro andar, toque na porta dele no mapa.</p>}
            </div>
          </>
        )}
        {!prova && <Previa andar={x ? (x.fase === 'decisao' ? x.andar + 1 : x.andar) : inicio} />}
        {aura && <p className="text-sm"><strong style={{ color: COR_MATERIA[aura.lider.materia] }}>{aura.nome}</strong>, de {aura.lider.nome}: {aura.descricao}</p>}
      </section>

      <details className="moldura p-4 text-sm" open={jogo.maiorAndar >= 3}>
        <summary className="mb-1 cursor-pointer text-base font-semibold">Táticas: o que o grupo faz sozinho</summary>
        <Chave campo="avancarSozinho" rotulo="Avançar sozinho" />
        <Chave campo="recuarSeAlguemCair" rotulo="Recuar se alguém cair" />
        <Chave campo="repetirExpedicao" rotulo="Repetir a expedição" />
        <Faixa campo="recuarComVidaAbaixoDe" rotulo="Recuar com vida média abaixo de" />
        <Faixa campo="curarAbaixoDe" rotulo="Curar quem estiver abaixo de" />
      </details>
    </div>
  )
}
