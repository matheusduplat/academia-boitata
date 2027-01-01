import { alternarNoGrupo, conselhoPara, construir, equiparMelhores, localDo, melhorarEquipado, NOME_MATERIA, recrutar, trocarNoGrupo, usarFeitico, type Conselho } from '@boitata/combate'
import { HeartCrack } from 'lucide-react'
import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { avisar } from '@/utility/avisos'
import { numero } from '@/utility/enumsAndObject/visual'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { soar } from '@/utility/som'
import { Moeda } from '../Moeda'

interface Acao { texto?: string; botao: string; custo?: number; fazer: () => void; pronto?: string }

/** O que dizer e fazer para cada conselho. */
function acaoDe(c: Conselho): Acao {
  const { aplicar, definir } = useJogo.getState()
  switch (c.tipo) {
    case 'trocar': return {
      texto: `${c.entra.nome}, de ${NOME_MATERIA[c.entra.materia]}, está na reserva.`,
      botao: c.sai ? `Colocar no lugar de ${c.sai.nome}` : 'Colocar no grupo',
      fazer: () => aplicar((e) => (c.sai ? trocarNoGrupo(e, c.sai.id, c.entra.id) : alternarNoGrupo(e, c.entra.id))), pronto: `${c.entra.nome} entrou no grupo.`,
    }
    case 'matricular': return {
      texto: `Você não tem ninguém de ${NOME_MATERIA[c.materia]} para colocar.`, botao: `Matricular aluno de ${NOME_MATERIA[c.materia]}`, custo: c.custo,
      fazer: () => aplicar((e) => recrutar(e, c.materia)), pronto: 'Aluno matriculado. Falta escolher as runas dele.',
    }
    case 'feitico': return c.feitico
      ? { texto: `${c.aluno.nome} pode usar ${c.feitico.nome}: ${c.feitico.descricao.toLowerCase()}`, botao: `Usar ${c.feitico.nome}`, fazer: () => aplicar((e) => usarFeitico(e, c.aluno.id, c.feitico!.id)), pronto: `${c.aluno.nome} agora usa ${c.feitico.nome}.` }
      : { botao: `Trocar runas de ${c.aluno.nome}`, fazer: () => definir({ aba: 'alunos', alunoAberto: c.aluno.id, abaDaFicha: 'feitico' }) }
    case 'construir': return { botao: 'Melhorar o Laboratório', custo: c.custo, fazer: () => aplicar((e) => construir(e, 'laboratorio')), pronto: 'O Laboratório subiu de nível.' }
    case 'equipar': return { texto: c.quantos === 1 ? 'Há um item melhor guardado na mochila.' : `Há ${c.quantos} itens melhores guardados na mochila.`, botao: 'Equipar os melhores', fazer: () => aplicar((e) => equiparMelhores(e)), pronto: 'Itens melhores em uso.' }
    case 'melhorar': return { botao: `Melhorar ${c.item.nome}, de ${c.aluno.nome}`, custo: c.custo, fazer: () => aplicar((e) => melhorarEquipado(e, c.aluno.id, c.slot)), pronto: `${c.item.nome} ficou mais forte.` }
    case 'treinar': return { botao: `Treinar no andar ${localDo(c.andar).andar}`, fazer: () => definir({ andarEscolhido: c.andar }) }
  }
}

/** Por que o grupo caiu, com um botão para a mudança que mais ajuda. */
export function Derrota({ motivo }: { motivo: string }) {
  const { jogo, andarEscolhido } = useJogo()
  const conselho = useMemo(() => conselhoPara(jogo), [jogo])
  const acao = conselho && acaoDe(conselho)
  const falta = (acao?.custo ?? 0) - jogo.ouro
  return (
    <div className="flex flex-col gap-2.5 rounded-lg bg-[#5a2a2a] px-3 py-2.5 text-sm font-medium text-[#ffdcd2]">
      <p className="flex items-start gap-2" role="status"><HeartCrack className="mt-0.5 size-4 shrink-0" aria-hidden /> {motivo}</p>
      {andarEscolhido !== null ? <p>O grupo vai para o andar {localDo(andarEscolhido).andar} quando esta luta acabar.</p> : acao && (
        <div className="flex flex-col gap-1.5">
          {acao.texto && <p className="text-[#fff1ec]">{acao.texto}</p>}
          <Button className="h-auto min-h-11 w-full px-3 py-2 whitespace-normal" disabled={falta > 0} onClick={() => {
            if (acao.custo) soar('ouro')
            acao.fazer()
            if (acao.pronto) avisar.certo(acao.pronto, { description: 'Vale a partir da próxima luta.' })
          }}>{acao.botao}{acao.custo !== undefined && <span className="flex items-center gap-1 tabular-nums"><Moeda className="size-4.5" /> {numero(acao.custo)}</span>}</Button>
          {falta > 0 && <p className="text-center text-xs">Faltam {numero(falta)} de ouro</p>}
        </div>
      )}
    </div>
  )
}
