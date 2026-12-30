import { auraDoGrupo, determinacaoDe, grupoAtual, localDo, NOME_RUNA, type EstadoJogo } from '@boitata/combate'
import { HeartCrack } from 'lucide-react'
import { COR_ELEMENTO, COR_MATERIA, COR_RARIDADE, numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'
import { Metas } from '../Metas'
import { Previa } from '../Previa'
import { Relatorio } from '../Relatorio'

/** O que o grupo está fazendo agora, em uma frase. */
function situacao({ expedicao: x, derrotas, parada, prova }: EstadoJogo) {
  if (prova) return { titulo: 'Prova de Mestre', texto: `${prova.aluno.nome} luta sem ajuda. Se passar, vira Mestre.` }
  const { ruina, andar, chefe } = localDo(x?.andar ?? parada)
  if (derrotas > 0) return {
    titulo: x?.fase === 'perdeu' ? 'O grupo caiu' : `${derrotas + 1}ª tentativa no andar ${andar}`,
    texto: <><Ajuda alvo="Determinação" titulo="Determinação">{['Cada derrota seguida no mesmo andar deixa o grupo 6% mais forte, até 60%.', 'O bônus some quando ele vence ou troca de andar.']}</Ajuda>: o grupo volta {Math.round(determinacaoDe(derrotas) * 100)}% mais forte.</>,
  }
  if (x?.fase === 'venceu' && chefe) return { titulo: `Vitória contra ${ruina.chefe}!`, texto: localDo(parada).indice > localDo(x.andar).indice ? `Uma nova Ruína se abriu: ${localDo(parada).ruina.nome}.` : 'O grupo se prepara para mais uma luta.' }
  return { titulo: `${ruina.nome}, andar ${andar}`, texto: 'Se o grupo cair, recomeça este andar com todos curados.' }
}

export function Controles() {
  const { jogo } = useJogo()
  const { expedicao: x, prova, ultima } = jogo
  const aura = auraDoGrupo(x?.grupo ?? grupoAtual(jogo))
  const { titulo, texto } = situacao(jogo)

  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <section className="flex flex-col gap-3 moldura p-4" aria-label="Situação">
        <div>
          <h2 className="font-heading text-xl">{titulo}</h2>
          <p className="mt-1 text-muted-foreground">{texto}</p>
        </div>
        {ultima && (
          <p className="text-sm">
            <span className="text-muted-foreground">Última luta: </span>
            <strong>+{numero(ultima.ouro)} de ouro, +{numero(ultima.xp)} de experiência</strong>
            {ultima.itens.map((i) => <span key={i.id} style={{ color: COR_RARIDADE[i.raridade] }}>, {i.nome}</span>)}
            {ultima.runas.map((r, i) => <span key={i} style={{ color: COR_ELEMENTO[r] }}>, Runa de {NOME_RUNA[r]}</span>)}
          </p>
        )}
        {!prova && jogo.derrotas > 0 && ultima?.relatorio?.motivo && (
          <p className="flex items-start gap-2 rounded-lg bg-[#5a2a2a] px-3 py-2.5 text-sm font-medium text-[#ffdcd2]" role="status"><HeartCrack className="mt-0.5 size-4 shrink-0" aria-hidden /> {ultima.relatorio.motivo.texto}</p>
        )}
        {!prova && <Previa andar={x?.andar ?? jogo.parada} />}
        {ultima?.relatorio && <Relatorio dados={ultima.relatorio} />}
        {aura && <p className="text-sm"><strong style={{ color: COR_MATERIA[aura.lider.materia] }}><Ajuda alvo={aura.nome} titulo={aura.nome} cor={COR_MATERIA[aura.lider.materia]}>{[aura.descricao, 'Vale a aura do Mestre com maior poder. Se ele cair, passa para o próximo.']}</Ajuda></strong>, de {aura.lider.nome}</p>}
      </section>
      <Metas />
    </div>
  )
}
