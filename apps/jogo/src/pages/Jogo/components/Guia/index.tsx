import { custoMelhoria, equiparMelhores, grupoAtual, melhorarEquipado, melhoriasNaMochila, NIVEL_MAXIMO, podeMatricular, RUNAS, TIPOS_ITEM, type EstadoJogo } from '@boitata/combate'
import { Lightbulb, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'

interface Dica { texto: string; botao?: string; acao?: () => void }

/** Escolhe um conselho pela situação atual, em vez de um tutorial fixo. */
function dicaPara(e: EstadoJogo, loja: Pick<ReturnType<typeof useJogo.getState>, 'aplicar' | 'definir' | 'andarEscolhido'>): Dica | null {
  const { aplicar, definir, andarEscolhido } = loja
  const grupo = grupoAtual(e)
  const abrir = (id: string) => () => definir({ aba: 'alunos', alunoAberto: id })
  const semItens = e.alunos.every((a) => Object.keys(a.equipamentos).length === 0)
  const espacoVago = grupo.find((a) => a.runas.includes(null))

  if (e.expedicao) {
    if (e.expedicao.corrupcao >= 30 && e.maiorAndar < 8) return { texto: 'A corrupção deixa os feitiços mais fortes, mas eles começam a falhar. Quem tem mais Controle aguenta melhor.' }
    if (e.maiorAndar >= 3) return null
    return e.maiorAndar === 0
      ? { texto: 'Seu grupo luta sozinho. A barra verde é a vida, e o contorno azul é um escudo.' }
      : { texto: 'Tudo o que o grupo acha vai para a bolsa. Recue enquanto ele está bem para guardar o que achou.' }
  }
  if (e.maiorAndar === 0 && !e.relatorio) return { texto: 'Boas-vindas à Academia Boitatá! Toque em “Descer do andar 1” e veja seu grupo lutar.' }
  if (melhoriasNaMochila(e) > 0 && semItens) return { texto: 'Você achou equipamento. Quem usa fica mais forte.', botao: 'Equipar o grupo', acao: () => aplicar(equiparMelhores) }
  if (e.descobertos.length <= 3 && espacoVago && RUNAS.some((r) => e.runas[r] > 0))
    return { texto: `${espacoVago.nome} tem um espaço de runa livre. Misture runas para descobrir feitiços novos.`, botao: 'Trocar runas', acao: abrir(espacoVago.id) }
  if (podeMatricular(e)) return { texto: 'O grupo leva quatro alunos, e você já tem ouro para matricular mais um.', botao: 'Ir à escola', acao: () => definir({ aba: 'escola' }) }
  const pronto = e.alunos.find((a) => a.nivel >= NIVEL_MAXIMO && !a.mestre)
  if (pronto) return { texto: `${pronto.nome} chegou ao nível máximo e pode virar Mestre, com um bônus para o grupo todo.`, botao: 'Ver a prova', acao: abrir(pronto.id) }
  if (e.relatorio?.desfecho === 'derrota') {
    if (melhoriasNaMochila(e) > 0) return { texto: 'O grupo caiu, mas há itens melhores guardados.', botao: 'Equipar o grupo', acao: () => aplicar(equiparMelhores) }
    const melhoravel = grupo.flatMap((a) => TIPOS_ITEM.map((t) => ({ a, t, item: a.equipamentos[t] })))
      .filter((x) => x.item && (x.item.melhoria ?? 0) < 2 && e.ouro >= custoMelhoria(x.item)).sort((x, y) => custoMelhoria(x.item!) - custoMelhoria(y.item!))[0]
    if (melhoravel) return { texto: `O grupo caiu. Melhorar ${melhoravel.item!.nome}, de ${melhoravel.a.nome}, custa ${custoMelhoria(melhoravel.item!)} de ouro.`, botao: 'Melhorar', acao: () => aplicar((x) => melhorarEquipado(x, melhoravel.a.id, melhoravel.t)) }
    const antes = e.parada - 1
    if (antes >= 1 && andarEscolhido === null) return { texto: `O andar ${e.parada} ainda está difícil. Ganhe experiência no andar ${antes} e depois volte.`, botao: `Escolher o andar ${antes}`, acao: () => definir({ andarEscolhido: antes }) }
  }
  return null
}

export function Guia() {
  const { jogo, guia, andarEscolhido, aplicar, definir } = useJogo()
  const dica = guia && !jogo.prova ? dicaPara(jogo, { aplicar, definir, andarEscolhido }) : null
  if (!dica) return null
  return (
    <aside className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-[#ffe6a8] py-3 pr-2 pl-4 text-[#2b1a08]" aria-label="Dica" aria-live="polite">
      <Lightbulb className="size-6 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1 basis-52 font-medium">{dica.texto}</p>
      {dica.botao && <Button className="h-10 px-4" onClick={dica.acao}>{dica.botao}</Button>}
      <button type="button" aria-label="Não mostrar mais dicas" title="Não mostrar mais dicas" onClick={() => definir({ guia: false })} className="grid size-10 place-items-center rounded-lg outline-none hover:bg-[#f3cf78] focus-visible:ring-3 focus-visible:ring-[#2b1a08]">
        <X className="size-5" aria-hidden />
      </button>
    </aside>
  )
}
