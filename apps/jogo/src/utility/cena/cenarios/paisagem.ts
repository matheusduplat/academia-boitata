import type { Container, Graphics } from 'pixi.js'
import type { Piso } from './piso'

/** O que cada Ruína desenha para virar cenário. `L` é a largura do palco e `chao`, a altura em que o piso começa. */
export interface Paisagem {
  /** Fica parado no fundo. */
  ceu?: (L: number, chao: number) => Container[]
  /** Silhueta distante, que quase não se mexe. Precisa emendar a cada L. */
  horizonte?: (L: number, chao: number) => Graphics
  /** Corre junto com o grupo. Precisa emendar a cada L. */
  parede: (L: number, chao: number) => Graphics
  /** Vão com profundidade, um entre cada par de luzes. */
  corredor?: (L: number, chao: number, comEscada: boolean) => { corredor: Container; olhar: (lado: number) => void }
  luz: {
    desenhar: (chao: number) => { luz: Container; quadro: (t: number) => void }
    /** Altura em que a peça é presa e em que o brilho aparece. */
    y: (chao: number) => number
    brilhoY: (chao: number) => number
    cor: string
    tamanho: number
  }
  piso: Piso
}

/** Quantas luzes cabem na largura do palco. */
export const quantosArcos = (L: number) => Math.max(3, Math.round(L / 330))
