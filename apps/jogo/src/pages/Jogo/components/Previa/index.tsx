import { ESPECIES, feiticoDasRunas, grupoAtual, localDo, NOME_RUNA, SOBRE_INIMIGO, type Runa } from '@boitata/combate'
import { lerChance, useChances } from '@/utility/hooks/Jogo/useChances'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Ajuda } from '../Ajuda'

/** Quem espera no andar, com fraquezas, e um aviso quando um feitiço do grupo rende pouco ali. */
export function Previa({ andar }: { andar: number }) {
  const { jogo } = useJogo()
  const { inimigos, andar: numero } = localDo(andar)
  const especies = [...new Set(inimigos)]
  const fracos = grupoAtual(jogo).filter((a) => {
    const f = feiticoDasRunas(a.runas)?.feitico
    return f?.dano && especies.every((e) => ESPECIES[e].resiste === f.elemento)
  })
  const chance = lerChance(useChances([andar])[0]!)
  const nome = (r: Runa) => NOME_RUNA[r]

  return (
    <div className="rounded-lg bg-muted px-3 py-2.5 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h4 className="font-semibold">No andar {numero}</h4>
        <p><Ajuda alvo="Chance de vencer" titulo="Chance de vencer">{['O jogo testa o seu grupo de agora contra este andar.', 'Já conta níveis, itens, runas, fraquezas e resistências.']}</Ajuda>: <strong style={{ color: chance.cor }}>{chance.nome}</strong></p>
      </div>
      <ul className="mt-1 flex flex-col gap-0.5">
        {especies.map((e) => {
          const { nome: n, resiste, fraco } = ESPECIES[e]
          const qtd = inimigos.filter((x) => x === e).length
          const dica = [resiste && `resiste a ${nome(resiste)}`, fraco && `fraco contra ${nome(fraco)}`].filter(Boolean).join(', ')
          return <li key={e}>{qtd > 1 && `${qtd}× `}<Ajuda alvo={n} titulo={n}>{[SOBRE_INIMIGO[e], fraco && `Feitiços de ${nome(fraco)} causam 25% mais dano nele.`, resiste && `Feitiços de ${nome(resiste)} causam só metade do dano nele.`]}</Ajuda>{dica && <span className="text-muted-foreground">: {dica}</span>}</li>
        })}
      </ul>
      {fracos.length > 0 && (
        <p className="mt-1.5 font-medium text-[#ffd98a]">O feitiço de {fracos.map((a) => a.nome).join(' e ')} perde metade da força aqui. Trocar as runas ajuda.</p>
      )}
    </div>
  )
}
