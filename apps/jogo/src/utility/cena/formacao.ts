import type { Ator } from './ator'

/**
 * O primeiro da fila segura a frente, perto do meio; os outros atacam de trás, sem sair do lugar.
 * Guardiões de Runas vão à frente, porque atraem a maior parte dos golpes.
 */
export function posicionar(atores: Ator[], L: number, chao: number) {
  const criaturas = atores.filter((a) => a.dados.dono)
  const grupo = atores.filter((a) => a.dados.lado === 'grupo' && !a.dados.dono)
    .sort((a, b) => Number(b.vida > 0) - Number(a.vida > 0) || Number(b.dados.materia === 'runas') - Number(a.dados.materia === 'runas'))
  const frente = L / 2 - 44
  const atras = frente - Math.min(172, L * 0.15)
  const passo = Math.min(88, (atras - 56) / Math.max(1, grupo.length - 2))
  grupo.forEach((a, i) => {
    a.x = i === 0 ? frente : atras - passo * (i - 1)
    a.y = chao + (i === 0 ? 86 : i % 2 ? 76 : 98)
    a.raiz.zIndex = a.y
  })
  // As criaturas ficam entre a frente e a retaguarda.
  criaturas.forEach((a, i) => {
    a.x = (frente + atras) / 2 + (i ? -8 : 6)
    a.y = chao + (i ? 70 : 104)
    a.raiz.zIndex = a.y
  })
  const ultimo = grupo[grupo.length - 1]
  for (const [a, x] of lugaresDosInimigos(atores, L)) a.x = x
  atores.filter((a) => a.dados.lado === 'inimigos').forEach((a, i, todos) => {
    a.y = chao + (todos.length === 1 ? 88 : i % 2 ? 98 : 78)
    a.raiz.zIndex = a.y
  })
  /** Meio e meia largura do grupo, para o círculo da aura. */
  return ultimo ? { centro: (frente + ultimo.x) / 2, meia: (frente - ultimo.x) / 2 + 62 } : { centro: frente, meia: 80 }
}

/** Chão livre entre o grupo e os inimigos. */
const ESPACO = 34

/** Os inimigos vivos se juntam diante do aluno que estiver mais à frente. */
export function lugaresDosInimigos(atores: Ator[], L: number): Map<Ator, number> {
  const vivos = atores.filter((a) => a.vida > 0)
  const alunos = vivos.filter((a) => a.dados.lado === 'grupo' && !a.dados.dono)
  const inimigos = vivos.filter((a) => a.dados.lado === 'inimigos')
  const lugares = new Map<Ator, number>()
  if (!inimigos.length) return lugares
  const frente = alunos.length ? alunos.reduce((x, y) => (y.x > x.x ? y : x)) : null
  let x = (frente?.x ?? L / 2) + (frente?.desenho.raio ?? 30) + ESPACO
  let anterior = 0
  for (const a of inimigos) {
    x += anterior * 1.08 + a.desenho.raio * (anterior ? 1.08 : 1)
    lugares.set(a, x)
    anterior = a.desenho.raio
  }
  // Em telas estreitas, aperta a fila para ninguém sair do palco.
  const primeiro = lugares.get(inimigos[0]!)!
  const sobra = x + anterior - (L - 12)
  if (sobra > 0 && x > primeiro) for (const [a, px] of lugares) lugares.set(a, primeiro + (px - primeiro) * Math.max(0.35, 1 - sobra / (x - primeiro)))
  return lugares
}
