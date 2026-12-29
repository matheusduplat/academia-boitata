export interface Sorte {
  /** Número em [0, 1). */
  proximo(): number
  entre(min: number, max: number): number
  chance(p: number): boolean
  escolher<T>(lista: readonly T[]): T
}

/** Gerador com semente (mulberry32): a mesma semente repete a mesma batalha no jogo e no servidor. */
export function criarSorte(semente: number): Sorte {
  let a = semente >>> 0
  const proximo = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    proximo,
    entre: (min, max) => min + proximo() * (max - min),
    chance: (p) => proximo() < p,
    escolher: (lista) => lista[Math.floor(proximo() * lista.length)]!,
  }
}
