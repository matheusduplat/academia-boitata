import type { Aluno } from '@boitata/combate'
import { cn } from '@/lib/utils'
import { corDaCapa } from '@/utility/enumsAndObject/visual'
import { moldeDe } from '@/utility/cena/figuras/aluno/molde'
import { emSvg } from '@/utility/cena/figuras/aluno/pincel'

const prontos = new Map<string, string>()

/** Busto com as mesmas peças da batalha, então o rosto é sempre o mesmo. */
function busto({ id, nome, materia, mestre }: Aluno) {
  const chave = `${materia}|${id}|${nome}|${mestre}`
  let pronto = prontos.get(chave)
  if (!pronto) {
    const { pecas, alto, costasNoRetrato } = moldeDe({ id, nome, materia, mestre })
    const cor = corDaCapa(id, materia)
    const formas = [costasNoRetrato ? pecas.capa : [], pecas.cabelo, pecas.tronco, pecas.cabeca, pecas.olhos, pecas.frente, pecas.tranca, pecas.ombro].flatMap((p) => p ?? [])
    // Coroa e chapéu alto entram inteiros; quem não usa aparece mais de perto.
    const y = Math.min(3, alto)
    const lado = 44 - y
    const x = 31 - lado / 2
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="${x} ${y} ${lado} ${lado}"><rect x="${x}" y="${y}" width="${lado}" height="${lado}" fill="#17424b"/><circle cx="31" cy="25" r="19" fill="${cor}" opacity=".2"/><circle cx="31" cy="25" r="14" fill="${cor}" opacity=".2"/>${emSvg(formas)}</svg>`
    prontos.set(chave, pronto = `data:image/svg+xml,${encodeURIComponent(svg)}`)
  }
  return pronto
}

export const Retrato = ({ aluno, className }: { aluno: Aluno; className?: string }) =>
  <img src={busto(aluno)} alt={`Retrato de ${aluno.nome}`} draggable={false} decoding="sync" className={cn('object-cover object-top', className)} />
