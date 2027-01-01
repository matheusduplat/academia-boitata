type P = readonly [x: number, y: number, bico?: 1]
const n = (v: number) => Math.round(v * 100) / 100

/** Contorno liso que passa por todos os pontos; os marcados com 1 viram bico. */
export function liso(...p: P[]) {
  const T = p.length
  const em = (i: number) => p[(i + T) % T]!
  // Quanto a curva se inclina em cada ponto: segue a linha entre os vizinhos, e no bico não se inclina.
  const jeito = (i: number) => (em(i)[2] ? [0, 0] as const : [(em(i + 1)[0] - em(i - 1)[0]) / 6, (em(i + 1)[1] - em(i - 1)[1]) / 6] as const)
  let d = `M${n(p[0]![0])} ${n(p[0]![1])}`
  for (let i = 0; i < T; i++) {
    const [a, b, ja, jb] = [em(i), em(i + 1), jeito(i), jeito(i + 1)]
    d += `C${n(a[0] + ja[0])} ${n(a[1] + ja[1])} ${n(b[0] - jb[0])} ${n(b[1] - jb[1])} ${n(b[0])} ${n(b[1])}`
  }
  return d + 'Z'
}

export type Espinha = readonly (readonly [x: number, y: number, raio: number])[]
/** Linha do meio de um corpo comprido, com muitos pontos entre os que foram dados. */
export function espinha(p: Espinha, passos = 10): Espinha {
  const c: [number, number, number][] = []
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, d, e] = [p[i - 1] ?? p[i]!, p[i]!, p[i + 1]!, p[i + 2] ?? p[i + 1]!]
    for (let k = 0; k < passos; k++) {
      const t = k / passos
      const em = (j: 0 | 1 | 2) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t)
      c.push([em(0), em(1), em(2)])
    }
  }
  return [...c, p[p.length - 1]!]
}
/** Ponto do corpo: `u` vai de -1 (ventre) a 1 (costas). */
export function lado(c: Espinha, i: number, u: number): [number, number] {
  const [a, b, [x, y, r]] = [c[Math.max(0, i - 1)]!, c[Math.min(c.length - 1, i + 1)]!, c[i]!]
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
  return [x - ((b[1] - a[1]) / l) * r * u, y + ((b[0] - a[0]) / l) * r * u]
}
/** Tira ao longo do corpo, entre dois lados. */
export function faixa(c: Espinha, de: number, ate: number, i0 = 0, i1 = c.length - 1) {
  const ida: string[] = []
  const volta: string[] = []
  for (let i = i0; i <= i1; i++) {
    ida.push(lado(c, i, de).map(n).join(' '))
    volta.unshift(lado(c, i, ate).map(n).join(' '))
  }
  return `M${[...ida, ...volta].join('L')}Z`
}
/** O mesmo caminho em outro tamanho e lugar. */
export const levar = (d: string, k: number, dx: number, dy: number) => {
  let par = 1
  return d.replace(/-?\d*\.?\d+/g, (v) => ` ${n(Number(v) * k + ((par ^= 1) ? dy : dx))}`)
}
