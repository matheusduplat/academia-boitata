import { TINTA } from '../tinta'

/** Do escuro ao claro: contorno, vinco, sombra, cor e luz. */
export type Rampa = readonly [string, string, string, string, string]
/** Uma forma do desenho. Com rampa ganha volume; com cor é chapada; com largura é só um traço. */
export interface Forma { d: string; rampa?: Rampa; cor?: string; largura?: number; alfa?: number; relevo?: number; semBorda?: boolean }

export const forma = (d: string, rampa: Rampa, relevo = 5, semBorda = false): Forma => ({ d, rampa, relevo, semBorda })
export const chapa = (d: string, cor: string, alfa = 1): Forma => ({ d, cor, alfa })
export const risco = (d: string, cor: string, largura = 0.8, alfa = 1): Forma => ({ d, cor, largura, alfa })

const canais = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export function mistura(a: string, b: string, k: number) {
  const [x, y] = [canais(a), canais(b)]
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * k).toString(16).padStart(2, '0')).join('')
}
/** Sombra puxada para o vinho e luz para o creme, para a cor não ficar só mais escura ou mais clara. */
export const rampaDe = (cor: string): Rampa => [mistura(cor, '#1c0820', 0.8), mistura(cor, '#3d1030', 0.58), mistura(cor, '#5a1a40', 0.32), cor, mistura(cor, '#fff3d6', 0.42)]
export const rampaEntre = (claro: string, escuro: string): Rampa => [mistura(escuro, '#12081a', 0.62), mistura(escuro, '#12081a', 0.2), mistura(claro, escuro, 0.62), claro, mistura(claro, '#fff3d6', 0.42)]

const n = (v: number) => Math.round(v * 100) / 100
/** Só comandos absolutos: a medida das peças sai lendo os pontos do caminho. */
export function bola(x: number, y: number, rx: number, ry = rx) {
  const [a, b] = [rx * 0.5523, ry * 0.5523]
  return `M${n(x - rx)} ${n(y)}C${n(x - rx)} ${n(y - b)} ${n(x - a)} ${n(y - ry)} ${n(x)} ${n(y - ry)}C${n(x + a)} ${n(y - ry)} ${n(x + rx)} ${n(y - b)} ${n(x + rx)} ${n(y)}C${n(x + rx)} ${n(y + b)} ${n(x + a)} ${n(y + ry)} ${n(x)} ${n(y + ry)}C${n(x - a)} ${n(y + ry)} ${n(x - rx)} ${n(y + b)} ${n(x - rx)} ${n(y)}Z`
}
type Ponto = readonly [x: number, y: number, raio: number]
/** Tubo que afina ou engrossa por uma lista de pontos: mangas, cabos e fitas. */
export function tubo(...p: Ponto[]) {
  const c: Ponto[] = []
  for (let i = 0; i < p.length - 1; i++) {
    const [p0, p1, p2, p3] = [p[i - 1] ?? p[i]!, p[i]!, p[i + 1]!, p[i + 2] ?? p[i + 1]!]
    for (let k = 0; k < 6; k++) {
      const t = k / 6
      const em = (j: 0 | 1 | 2) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)
      c.push([em(0), em(1), em(2)])
    }
  }
  c.push(p[p.length - 1]!)
  const lado = (u: number) => c.map(([x, y, r], i) => {
    const [a, b] = [c[Math.max(0, i - 1)]!, c[Math.min(c.length - 1, i + 1)]!]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return `${n(x - ((b[1] - a[1]) / l) * r * u)} ${n(y + ((b[0] - a[0]) / l) * r * u)}`
  })
  const [i, f] = [c[0]!, c[c.length - 1]!]
  return `M${[...lado(1).reverse(), ...lado(-1)].join('L')}Z${bola(...i)}${bola(...f)}`
}

/** Quanto a luz e a sombra entram na forma; vem do alto, à esquerda. */
const desvios = (relevo = 5) => { const k = relevo / 5; return { sombra: [-0.9 * k, -1.7 * k], luz: [0.55 * k, 0.8 * k] } as const }
const BORDA = 1.15
export const CONTORNO = 2.2

/** Pinta as formas; `soContorno` faz a silhueta escura que fica atrás do corpo todo. */
export function pintar(g: CanvasRenderingContext2D, formas: readonly Forma[], soContorno = false) {
  g.lineCap = g.lineJoin = 'round'
  for (const f of formas) {
    const p = new Path2D(f.d)
    if (soContorno) {
      if (!f.rampa || f.semBorda) continue
      g.strokeStyle = TINTA
      g.lineWidth = CONTORNO
      g.stroke(p)
      continue
    }
    g.globalAlpha = f.alfa ?? 1
    if (f.largura) { g.strokeStyle = f.cor!; g.lineWidth = f.largura; g.stroke(p); continue }
    if (!f.rampa) { g.fillStyle = f.cor!; g.fill(p); continue }
    const [borda, , escuro, cor, claro] = f.rampa
    if (!f.semBorda) { g.strokeStyle = borda; g.lineWidth = BORDA; g.stroke(p) }
    const { sombra, luz } = desvios(f.relevo)
    g.save()
    g.fillStyle = claro
    g.fill(p)
    g.clip(p)
    g.translate(luz[0], luz[1])
    g.fillStyle = escuro
    g.fill(p)
    g.clip(p)
    g.translate(sombra[0] - luz[0], sombra[1] - luz[1])
    g.fillStyle = cor
    g.fill(p)
    g.restore()
  }
  g.globalAlpha = 1
}

/** O mesmo desenho em SVG, para os retratos. */
export function emSvg(formas: readonly Forma[]) {
  const risca = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
  const fora = formas.filter((f) => f.rampa && !f.semBorda).map((f) => `<path d="${f.d}"/>`).join('')
  return `<g ${risca} stroke="${TINTA}" stroke-width="${CONTORNO}">${fora}</g>` + formas.map((f, i) => {
    if (f.largura) return `<path d="${f.d}" ${risca} stroke="${f.cor}" stroke-width="${f.largura}" opacity="${f.alfa ?? 1}"/>`
    if (!f.rampa) return `<path d="${f.d}" fill="${f.cor}" opacity="${f.alfa ?? 1}"/>`
    const [borda, , escuro, cor, claro] = f.rampa
    const { sombra, luz } = desvios(f.relevo)
    const uso = (fill: string) => `<use href="#f${i}" fill="${fill}"/>`
    return `<defs><path id="f${i}" d="${f.d}"/><clipPath id="c${i}"><use href="#f${i}"/></clipPath></defs>`
      + (f.semBorda ? '' : `<path d="${f.d}" ${risca} stroke="${borda}" stroke-width="${BORDA}"/>`)
      + `${uso(claro)}<g clip-path="url(#c${i})"><g transform="translate(${luz[0]} ${luz[1]})">${uso(escuro)}<g clip-path="url(#c${i})"><g transform="translate(${sombra[0] - luz[0]} ${sombra[1] - luz[1]})">${uso(cor)}</g></g></g></g>`
  }).join('')
}

/** Caixa que contém as formas, com folga para o contorno. */
export function medir(formas: readonly Forma[]) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]
  for (const f of formas) {
    const v = f.d.match(/-?\d*\.?\d+/g)!.map(Number)
    for (let i = 0; i + 1 < v.length; i += 2) { x0 = Math.min(x0, v[i]!); x1 = Math.max(x1, v[i]!); y0 = Math.min(y0, v[i + 1]!); y1 = Math.max(y1, v[i + 1]!) }
  }
  const folga = 2
  return { x: Math.floor(x0 - folga), y: Math.floor(y0 - folga), w: Math.ceil(x1 + folga) - Math.floor(x0 - folga), h: Math.ceil(y1 + folga) - Math.floor(y0 - folga) }
}
