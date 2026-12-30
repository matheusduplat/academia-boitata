import { custoConstrucao, podeMatricular } from '@boitata/combate'
import { GraduationCap, Hammer, Store } from 'lucide-react'
import { useJogo } from '@/utility/hooks/Jogo/useJogo'
import { Abas } from '../Abas'
import { Construcoes, PREDIOS } from './Construcoes'
import { LojaDeRunas } from './LojaDeRunas'
import { Matricula } from './Matricula'

export function Escola() {
  const { jogo, abaDaEscola, definir } = useJogo()
  const daParaConstruir = PREDIOS.some((c) => { const custo = custoConstrucao(jogo, c); return custo !== null && jogo.ouro >= custo })
  return (
    <Abas rotulo="Partes da escola" atual={abaDaEscola} aoMudar={(abaDaEscola) => definir({ abaDaEscola })} abas={[
      { id: 'matricula', nome: 'Matrícula', Icone: GraduationCap, aviso: podeMatricular(jogo) ? 'há ouro para matricular' : undefined, conteudo: <Matricula /> },
      { id: 'obras', nome: 'Obras', Icone: Hammer, aviso: daParaConstruir ? 'há ouro para construir' : undefined, conteudo: <Construcoes /> },
      { id: 'loja', nome: 'Loja', Icone: Store, conteudo: <LojaDeRunas /> },
    ]} />
  )
}
