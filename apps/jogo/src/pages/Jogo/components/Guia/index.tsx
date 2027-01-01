import { custoConstrucao, custoMelhoria, equiparMelhores, grupoAtual, localDo, MELHORIA_MAXIMA, melhorarEquipado, melhoriasNaMochila, podeMatricular, prontoParaProva, RUNAS, TIPOS_ITEM, type EstadoJogo } from '@boitata/combate'
import { X } from 'lucide-react'
import mascote from '@/assets/marca/mascote.svg'
import { Button } from '@/components/ui/button'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'

interface Dica { texto: string; botao?: string; acao?: () => void }

/** Escolhe um conselho pela situação atual. O grupo joga sozinho; as dicas apontam o que só o jogador decide. */
function dicaPara(e: EstadoJogo, { aplicar, definir }: Pick<ReturnType<typeof useJogo.getState>, 'aplicar' | 'definir'>): Dica | null {
  const grupo = grupoAtual(e)
  const abrir = (id: string) => () => definir({ aba: 'alunos', alunoAberto: id, abaDaFicha: 'feitico' })
  const espacoVago = grupo.find((a) => a.runas.includes(null))

  if (e.maiorAndar === 0) return { texto: 'Boas-vindas à Academia Boitatá! Professor e alunos lutam sozinhos e continuam treinando com o jogo fechado. Você cuida das runas, dos itens e da escola.' }
  if (e.descobertos.length <= 3 && espacoVago && RUNAS.some((r) => e.runas[r] > 0))
    return { texto: `${espacoVago.nome} tem um espaço de runa livre. Misture runas para descobrir feitiços novos.`, botao: 'Trocar runas', acao: abrir(espacoVago.id) }
  if (podeMatricular(e)) return { texto: 'Cabem quatro no grupo, e você já tem ouro para matricular mais um aluno.', botao: 'Ir à escola', acao: () => definir({ aba: 'escola', abaDaEscola: 'matricula' }) }
  if (melhoriasNaMochila(e) > 0) return { texto: 'Há itens melhores guardados na mochila.', botao: 'Equipar o grupo', acao: () => aplicar((x) => equiparMelhores(x)) }
  const pronto = e.alunos.find(prontoParaProva)
  if (pronto) return { texto: `${pronto.nome} já pode virar Mestre, com um bônus para o grupo todo.`, botao: 'Ver a prova', acao: abrir(pronto.id) }
  if (Object.values(e.construcoes).every((n) => n === 0) && e.ouro >= custoConstrucao(e, 'laboratorio')!)
    return { texto: 'Você já tem ouro para a primeira construção da escola. O bônus é permanente.', botao: 'Ir à escola', acao: () => definir({ aba: 'escola', abaDaEscola: 'obras' }) }
  if (e.derrotas >= 3) {
    const melhoravel = grupo.flatMap((a) => TIPOS_ITEM.map((t) => ({ a, t, item: a.equipamentos[t] })))
      .filter((x) => x.item && (x.item.melhoria ?? 0) < MELHORIA_MAXIMA && e.ouro >= custoMelhoria(x.item)).sort((x, y) => custoMelhoria(x.item!) - custoMelhoria(y.item!))[0]
    if (melhoravel) return { texto: `O andar ${localDo(e.parada).andar} está resistindo. Melhorar ${melhoravel.item!.nome}, de ${melhoravel.a.nome}, custa ${custoMelhoria(melhoravel.item!)} de ouro.`, botao: 'Melhorar', acao: () => aplicar((x) => melhorarEquipado(x, melhoravel.a.id, melhoravel.t)) }
    return { texto: `O andar ${localDo(e.parada).andar} está resistindo. Veja as fraquezas de quem está lá e teste outras runas.`, botao: 'Trocar runas', acao: abrir(grupo[0]!.id) }
  }
  if ((e.expedicao?.corrupcao ?? 0) >= 30 && e.maiorAndar < 8) return { texto: 'A corrupção deixa os feitiços mais fortes, mas eles começam a falhar. Quem tem mais Controle aguenta melhor.' }
  return null
}

export function Guia() {
  const { jogo, guia, aplicar, definir } = useJogo()
  const dica = guia && !jogo.prova ? dicaPara(jogo, { aplicar, definir }) : null
  if (!dica) return null
  return (
    <aside className="relative flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-[#ffe6a8] py-3 pr-14 pl-4 text-[#2b1a08]" aria-label="Dica" aria-live="polite">
      <img src={mascote} alt="" className="-my-1 h-14 w-auto shrink-0" />
      <p className="min-w-0 flex-1 basis-36 font-medium">{dica.texto}</p>
      {dica.botao && <Button className="h-10 px-4" onClick={dica.acao}>{dica.botao}</Button>}
      <button type="button" aria-label="Não mostrar mais dicas" title="Não mostrar mais dicas" onClick={() => definir({ guia: false })} className="absolute top-2 right-2 grid size-10 place-items-center rounded-lg outline-none hover:bg-[#f3cf78] sm:top-1/2 sm:-translate-y-1/2 focus-visible:ring-3 focus-visible:ring-[#2b1a08]">
        <X className="size-5" aria-hidden />
      </button>
    </aside>
  )
}
