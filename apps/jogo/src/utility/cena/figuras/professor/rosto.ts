import type { Rampa } from '../aluno/pincel'
import { bola, chapa, forma, risco, type Forma } from '../aluno/pincel'
import type { Visual } from '../aluno/cores'
import { TINTA } from '../tinta'

/** Rosto de adulto: queixo mais marcado e olhos menores que os dos alunos. */
export function rostoAdulto(v: Visual, { boca, blush = true, sobrancelha = 1.1 }: { boca: string; blush?: boolean; sobrancelha?: number }): Forma[] {
  const p = v.pele
  return [
    forma('M22.4 24C22.4 18 26 15.8 31 15.8C37 15.8 40.2 19.2 40.3 25C40.4 29.6 39.8 32.8 38 35.4C36.4 37.8 34.4 38.9 32.4 38.7C27.8 38 22.8 32.6 22.4 24Z', p, 6),
    forma('M22.8 27C20.2 25.6 19 27.4 19.7 29.8C20.3 31.8 22 32.4 23.5 31.3Z', p, 2), risco('M21.2 28.2C22 28.2 22.2 29 21.8 29.9', p[1], 0.6),
    ...(blush ? [chapa(bola(26.8, 31.6, 1.8, 1), '#ff5a4a', 0.24), chapa(bola(38, 31.6, 1.1, 0.9), '#ff5a4a', 0.24)] : []),
    risco('M34.3 28.6C35.6 30.4 35.7 31.3 34.2 31.6', p[1], 0.65), risco(boca, v.boca, 0.85),
    risco('M26.2 23.1C28 21.7 30.6 21.7 32 22.8M35.1 22.7C36.4 21.7 38.1 21.8 39.1 22.9', v.sobrancelha, sobrancelha),
  ]
}

const OLHOS = [[29.3, 2.25], [36.6, 1.8]] as const
export const olhosDeAdulto = (v: Visual, palpebra?: string): Forma[] => OLHOS.flatMap(([x, w]) => [
  ...(palpebra ? [chapa(`M${x - w - 0.4} 26.6C${x - w * 0.6} 22.6 ${x + w * 0.6} 22.6 ${x + w + 0.4} 26.2Z`, palpebra)] : []),
  chapa(bola(x, 27, w, 2.15), '#ffffff'),
  chapa(bola(x + 0.4, 27, w * 0.7, 2.05), v.iris[0]), chapa(bola(x + 0.4, 28, w * 0.5, 0.95), v.iris[1]), chapa(bola(x + 0.45, 27, w * 0.36, 1.1), TINTA), chapa(bola(x + 0.95, 26.1, 0.56), '#ffffff'),
  risco(`M${x - w - 0.4} 26.5C${x - w * 0.6} 24.4 ${x + w * 0.6} 24.2 ${x + w + 0.3} 26`, TINTA, 1.05),
])
export const olhosFechadosDeAdulto = (): Forma[] => OLHOS.map(([x, w]) => risco(`M${x - w} 27.2C${x - w * 0.5} 28.5 ${x + w * 0.5} 28.5 ${x + w} 27.2`, TINTA, 0.95))
export const SORRISO = 'M31 34.2C32.8 35.6 35 35.2 36 33.8'

/** Passarinho pousado, olhando para a direita, com os pés em (x, y). */
export function passaro(x: number, y: number, costas: Rampa, peito: string, k = 1): Forma[] {
  const p = (dx: number, dy: number) => `${(x + dx * k).toFixed(2)} ${(y + dy * k).toFixed(2)}`
  return [
    risco(`M${p(-0.8, -1.5)}L${p(-0.8, 0)}M${p(0.8, -1.5)}L${p(0.8, 0)}`, '#5a3420', 0.8),
    forma(`M${p(-3.4, -4.6)}L${p(-8.6, -1.6)}L${p(-3, -2.2)}Z`, costas, 2),
    forma(`M${p(-4, -4)}C${p(-4.4, -8)} ${p(-1, -11.4)} ${p(2, -11.2)}C${p(5, -11)} ${p(5.4, -8)} ${p(4.2, -5.4)}C${p(2.8, -1.4)} ${p(-3, -0.4)} ${p(-4, -4)}Z`, costas, 3),
    chapa(`M${p(4.2, -6.4)}C${p(3.6, -2.2)} ${p(-0.6, -1)} ${p(-2, -2.4)}C${p(0.6, -3.6)} ${p(1.8, -5.6)} ${p(2, -7.4)}Z`, peito),
    forma(`M${p(4.4, -9.4)}L${p(7.4, -8.2)}L${p(4.4, -7.4)}Z`, ['#4a2022', '#96501f', '#d18f2c', '#ffcf5c', '#fff4b5'], 1),
    risco(`M${p(-3, -5.2)}C${p(-1.6, -3.6)} ${p(0.2, -4)} ${p(0.8, -6)}`, costas[1], 0.8), chapa(bola(x + 2.5 * k, y - 8.8 * k, 0.75), TINTA), chapa(bola(x + 2.8 * k, y - 9.1 * k, 0.28), '#ffffff'),
  ]
}
/** O mesmo passarinho de asas abertas, com o meio em (x, y). */
export function passaroVoando(x: number, y: number, costas: Rampa, peito: string): Forma[] {
  return [
    forma(`M${x + 1} ${y - 1}C${x + 2} ${y - 5} ${x + 1} ${y - 8} ${x - 1.5} ${y - 9.5}C${x - 2.5} ${y - 6} ${x - 2.5} ${y - 3} ${x - 1.5} ${y - 0.5}Z`, costas, 2),
    forma(`M${x - 3} ${y - 0.5}L${x - 8.5} ${y - 1.5}L${x - 7} ${y + 0.6}L${x - 8.5} ${y + 2}L${x - 2.5} ${y + 1.8}Z`, costas, 2),
    forma(`M${x - 4} ${y + 0.5}C${x - 2} ${y - 3} ${x + 3} ${y - 4} ${x + 5} ${y - 1.5}C${x + 5.5} ${y + 1.5} ${x + 1} ${y + 3.5} ${x - 4} ${y + 0.5}Z`, costas, 3), chapa(`M${x + 4.6} ${y}C${x + 3} ${y + 2.6} ${x - 0.5} ${y + 2.4} ${x - 2.5} ${y + 1.2}C${x} ${y + 1} ${x + 2.5} ${y + 0.6} ${x + 4.6} ${y}Z`, peito),
    forma(`M${x + 4.8} ${y - 1.8}L${x + 7.6} ${y - 0.8}L${x + 4.8} ${y - 0.1}Z`, ['#4a2022', '#96501f', '#d18f2c', '#ffcf5c', '#fff4b5'], 1), chapa(bola(x + 3.4, y - 1.5, 0.6), TINTA),
    forma(`M${x + 0.5} ${y - 0.5}C${x - 1} ${y - 5} ${x - 4} ${y - 7.5} ${x - 7} ${y - 8}C${x - 6.5} ${y - 4.5} ${x - 5} ${y - 1.5} ${x - 2} ${y + 0.8}Z`, costas, 2),
  ]
}
