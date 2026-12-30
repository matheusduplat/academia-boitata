import type { Aluno } from '@boitata/combate'
import { useEffect, useRef } from 'react'
import { exibir, VITRINE } from '@/utility/cena/vitrine'

/** O aluno de corpo inteiro, com o mesmo desenho da batalha. */
export function FiguraAluno({ aluno: { id, nome, materia, mestre } }: { aluno: Aluno }) {
  const caixa = useRef<HTMLDivElement>(null)
  useEffect(() => exibir({ id, nome, materia, mestre }, caixa.current!), [id, nome, materia, mestre])
  return <div ref={caixa} style={{ width: VITRINE.largura, height: VITRINE.altura }} role="img" aria-label={`${nome} de corpo inteiro`} />
}
