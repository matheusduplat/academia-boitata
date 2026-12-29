import { auraDoGrupo, avancar, grupoAtual, iniciarExpedicao, proximoAndar, recuar, type Bolsa, type EstadoJogo, type Taticas } from '@boitata/combate'
import { Pause, Play } from 'lucide-react'
import { useId } from 'react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { COR_MATERIA, COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Metas } from '../Metas'
import { Previa } from '../Previa'

function Chave({ campo, rotulo }: { campo: 'equiparSozinho' | 'recuarSeAlguemCair'; rotulo: string }) {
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

const achados = ({ ouro, itens, runas }: Bolsa) =>
  [`${numero(ouro)} de ouro`, itens.length && `${itens.length} ${itens.length === 1 ? 'item' : 'itens'}`, runas.length && `${runas.length} ${runas.length === 1 ? 'runa' : 'runas'}`].filter(Boolean).join(', ')

/** O que o grupo está fazendo agora, em uma frase. */
function situacao({ expedicao: x, treino, taticas, relatorio }: EstadoJogo) {
  if (!taticas.automatico) return { titulo: 'Em pausa', texto: x ? 'O grupo espera a sua decisão depois de cada luta.' : 'O grupo só desce quando você mandar.' }
  if (treino && (treino.faltam > 0 || (x && x.andar < treino.alvo))) {
    const n = treino.faltam
    return { titulo: `Ganhando força no andar ${treino.alvo - 1}`, texto: n > 0 ? `${n === 1 ? 'Falta 1 vitória' : `Faltam ${n} vitórias`} para tentar o andar ${treino.alvo} de novo.` : `Pronto para tentar o andar ${treino.alvo} de novo.` }
  }
  if (treino) return { titulo: `Nova tentativa no andar ${treino.alvo}`, texto: 'O grupo voltou mais forte.' }
  if (relatorio?.desfecho === 'concluida' && !x) return { titulo: 'O Boitatá foi vencido!', texto: 'O grupo já se prepara para descer de novo.' }
  return { titulo: 'Descendo o porão', texto: 'O grupo luta, volta para descansar e se equipa sozinho.' }
}

export function Controles() {
  const { jogo, andarEscolhido, recuarDepois, aplicar, definir } = useJogo()
  const { expedicao: x, prova, relatorio, taticas } = jogo
  const aura = auraDoGrupo(x?.grupo ?? grupoAtual(jogo))
  const proximo = andarEscolhido ?? proximoAndar(jogo)
  const { titulo, texto } = situacao(jogo)
  const automatico = (v: boolean) => aplicar((e) => ({ ...e, taticas: { ...e.taticas, automatico: v } }))

  return (
    <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <section className="flex flex-col gap-4 moldura p-4" aria-label="Expedição">
        {prova ? (
          <p className="text-muted-foreground">{prova.aluno.nome} enfrenta a prova sem ajuda. Se passar, vira Mestre.</p>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-heading text-xl">{titulo}</h3>
                <p className="mt-1 text-muted-foreground">{texto}</p>
              </div>
              <Button variant={taticas.automatico ? 'secondary' : 'default'} className="h-11 shrink-0 px-4 text-base" onClick={() => automatico(!taticas.automatico)}>
                {taticas.automatico ? <><Pause aria-hidden /> Pausar</> : <><Play aria-hidden /> Automático</>}
              </Button>
            </div>
            <dl className="grid gap-1 text-sm">
              {x && <div><dt className="inline text-muted-foreground">Nesta descida: </dt><dd className="inline font-semibold">{achados(x.bolsa)}</dd></div>}
              {relatorio && <div><dt className="inline text-muted-foreground">Última volta: </dt><dd className="inline font-semibold">{achados(relatorio)}{relatorio.itens.map((i) => <span key={i.id} className="font-normal" style={{ color: COR_RARIDADE[i.raridade] }}> · {i.nome}</span>)}</dd></div>}
            </dl>
            {!taticas.automatico && (
              <div className="flex flex-wrap gap-2">
                {!x && <Button variant="secondary" className="h-11 px-5 text-base" onClick={() => { definir({ andarEscolhido: null }); aplicar((e) => iniciarExpedicao({ ...e, treino: andarEscolhido === null ? e.treino : null }, proximo)) }}>Descer do andar {proximo}</Button>}
                {x?.fase === 'decisao' && <Button variant="secondary" className="h-11 px-5 text-base" onClick={() => aplicar(avancar)}>Descer ao andar {x.andar + 1}</Button>}
                {x && (
                  <Button variant="secondary" className="h-11 px-5 text-base" aria-pressed={recuarDepois} onClick={() => (x.fase === 'decisao' ? aplicar(recuar) : definir({ recuarDepois: !recuarDepois }))}>
                    {x.fase === 'decisao' ? 'Voltar com a bolsa' : recuarDepois ? 'Vai voltar após a luta (cancelar)' : 'Voltar após esta luta'}
                  </Button>
                )}
              </div>
            )}
            <Previa andar={x ? x.andar : proximo} />
          </>
        )}
        {aura && <p className="text-sm"><strong style={{ color: COR_MATERIA[aura.lider.materia] }}>{aura.nome}</strong>, de {aura.lider.nome}: {aura.descricao}</p>}
      </section>

      <div className="flex flex-col gap-4">
      <Metas />
      <details className="moldura p-4 text-sm">
        <summary className="cursor-pointer text-base font-semibold">Ajustes do automático</summary>
        <div className="mt-2">
          <Chave campo="equiparSozinho" rotulo="Vestir itens melhores ao achar" />
          <Chave campo="recuarSeAlguemCair" rotulo="Voltar se alguém cair" />
          <Faixa campo="recuarComVidaAbaixoDe" rotulo="Voltar com vida média abaixo de" />
          <Faixa campo="curarAbaixoDe" rotulo="Curar quem estiver abaixo de" />
        </div>
      </details>
      </div>
    </div>
  )
}
