import { ESPECIES, feiticoDasRunas, grupoAtual, NOME_RUNA, RUINA, SOBRE_INIMIGO, type Runa } from '@boitata/combate'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'

/** Quem espera no andar, com fraquezas, e um aviso quando um feitiço do grupo não serve ali. */
export function Previa({ andar }: { andar: number }) {
  const { jogo } = useJogo()
  const inimigos = RUINA.inimigos[Math.min(andar, RUINA.andares) - 1]!
  const especies = [...new Set(inimigos)]
  const inuteis = grupoAtual(jogo).filter((a) => {
    const f = feiticoDasRunas(a.runas)?.feitico
    return f?.dano && especies.every((e) => ESPECIES[e].imune === f.elemento)
  })
  const nome = (r: Runa) => NOME_RUNA[r]

  return (
    <div className="rounded-lg bg-muted px-3 py-2.5 text-sm">
      <h4 className="font-semibold">No andar {Math.min(andar, RUINA.andares)}</h4>
      <ul className="mt-1 flex flex-col gap-0.5">
        {especies.map((e) => {
          const { nome: n, imune, fraco } = ESPECIES[e]
          const qtd = inimigos.filter((x) => x === e).length
          const dica = [imune && `imune a ${nome(imune)}`, fraco && `fraco contra ${nome(fraco)}`].filter(Boolean).join(', ')
          return <li key={e}>{qtd > 1 && `${qtd}× `}<Ajuda alvo={n} titulo={n}>{[SOBRE_INIMIGO[e], fraco && `Feitiços de ${nome(fraco)} causam 25% mais dano nele.`, imune && `Feitiços de ${nome(imune)} não causam dano nele.`]}</Ajuda>{dica && <span className="text-muted-foreground">: {dica}</span>}</li>
        })}
      </ul>
      {inuteis.length > 0 && (
        <p className="mt-1.5 font-medium text-[#ffd98a]">O feitiço de {inuteis.map((a) => a.nome).join(' e ')} não causa dano aqui. Troque as runas.</p>
      )}
    </div>
  )
}
