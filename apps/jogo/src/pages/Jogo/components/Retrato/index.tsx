import type { Aluno } from '@boitata/combate'
import { cn } from '@/lib/utils'
import { corDaCapa } from '@/utility/enumsAndObject/visual'
import { cabeloDeTras, enfeiteDeTras, frente, olhos, rosto, tranca } from '@/utility/cena/figuras/aluno/cabeca'
import { visualDe } from '@/utility/cena/figuras/aluno/cores'
import { ombro, tronco } from '@/utility/cena/figuras/aluno/corpo'
import { emSvg, medir } from '@/utility/cena/figuras/aluno/pincel'

const prontos = new Map<string, string>()

/** Busto com as mesmas peças da batalha, então o rosto é sempre o mesmo. */
function busto({ id, nome, materia, mestre }: Aluno) {
  const chave = `${materia}|${id}|${nome}|${mestre}`
  let pronto = prontos.get(chave)
  if (!pronto) {
    const v = visualDe({ id, nome, materia, mestre })
    const cor = corDaCapa(id, materia)
    const alto = [...enfeiteDeTras(v), ...frente(v)]
    const formas = [...enfeiteDeTras(v), ...cabeloDeTras(v), ...tronco(v), ...rosto(v), ...olhos(v), ...frente(v), ...tranca(v), ...ombro(v)]
    // Coroa e chapéu alto entram inteiros; quem não usa aparece mais de perto.
    const y = Math.min(3, medir(alto).y)
    const lado = 44 - y
    const x = 31 - lado / 2
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="${x} ${y} ${lado} ${lado}"><rect x="${x}" y="${y}" width="${lado}" height="${lado}" fill="#17424b"/><circle cx="31" cy="25" r="19" fill="${cor}" opacity=".2"/><circle cx="31" cy="25" r="14" fill="${cor}" opacity=".2"/>${emSvg(formas)}</svg>`
    prontos.set(chave, pronto = `data:image/svg+xml,${encodeURIComponent(svg)}`)
  }
  return pronto
}

export const Retrato = ({ aluno, className }: { aluno: Aluno; className?: string }) =>
  <img src={busto(aluno)} alt={`Retrato de ${aluno.nome}`} draggable={false} decoding="sync" className={cn('object-cover object-top', className)} />
