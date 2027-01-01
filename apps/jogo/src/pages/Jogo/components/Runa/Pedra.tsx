import { NOME_RUNA, type Runa } from '@boitata/combate'
import { cn } from '@/lib/utils'
import { bola, chapa, emSvg, forma, mistura, rampaDe, risco, type Forma } from '@/utility/cena/figuras/aluno/pincel'
import { liso } from '@/utility/cena/figuras/chefe/formas'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'

/** Cada elemento tem a sua pedra, o seu símbolo e um detalhe que ele deixou nela. */
const PEDRA: Record<Runa, { contorno: string; face: string; simbolo: string; fundo?: string; detalhe: (cor: string) => Forma[] }> = {
  fogo: {
    contorno: liso([9, 5, 1], [17, 2.5], [25, 5.5, 1], [31, 15], [29.5, 27, 1], [23, 33], [11, 33.5, 1], [4, 27], [3, 15, 1]), face: liso([9.5, 6, 1], [17, 3.6], [24.5, 6.4, 1], [20, 8], [10, 8.6], [4.5, 14.5, 1]),
    simbolo: 'M17 9.500C17.500 13 23 15.500 23 21C23 24.800 20.300 27.500 17 27.500C13.700 27.500 11 24.800 11 21C11 18.800 12 17.200 13.200 16C13.500 18 14.400 19 15.500 18.800C17.200 18.500 15.800 14 17 9.500Z',
    detalhe: (c) => [risco('M25.500 8L27 12L25.500 14.500M6 25L8.500 27.500L8 30M27.500 24L25.500 27.500', c, 0.9, 0.9)],
  },
  agua: {
    contorno: liso([17, 2.5], [26, 5], [31.3, 13], [31, 24], [25, 31.5], [16, 33.5], [7, 30.5], [2.8, 22], [3.5, 12], [8.5, 5]), face: liso([6, 11], [11, 5.5], [18, 4], [24, 6], [17, 6.6], [10, 9.5]),
    simbolo: 'M17 9C20.300 13.500 23 17 23 21C23 24.800 20.300 27.500 17 27.500C13.700 27.500 11 24.800 11 21C11 17 13.700 13.500 17 9Z',
    detalhe: (c) => [risco('M14.300 21.500C14.600 23.300 15.600 24.300 17.200 24.500', c, 1), risco('M26 10C28.500 13 29 17 28.300 20M6 24C7.500 27.500 10 29.500 13 30.200', '#ffffff', 0.8, 0.3)],
  },
  vento: {
    contorno: liso([11, 4, 1], [20, 2.5], [29, 7, 1], [31.5, 17], [27, 29, 1], [18, 33.5], [7, 31, 1], [2.5, 20], [5, 9]), face: liso([11.3, 5, 1], [20, 3.7], [28, 7.6, 1], [20, 7.4], [12, 8.5], [5.8, 11.5]),
    simbolo: 'M9.500 15L17.500 15C21 15 21 10.300 18 10.300C16.800 10.300 16 11 15.700 11.900M9.500 19L22 19C25.800 19 25.800 14 22.600 14C21.500 14 20.700 14.700 20.400 15.500M9.500 23L17 23C20.500 23 20.500 27.700 17.500 27.700C16.300 27.700 15.500 27 15.200 26.100', fundo: '',
    detalhe: () => [risco('M5.500 26C8 28.500 11 30 14.500 30.500M25 9.500C27.300 11.500 28.500 14 28.800 17', '#ffffff', 0.8, 0.4)],
  },
  vida: {
    contorno: liso([8, 7, 1], [15, 3], [24, 4, 1], [30.5, 12], [31, 24], [25, 32, 1], [14, 33.5], [5, 29, 1], [3, 17]), face: liso([8.5, 8, 1], [15, 4.2], [23.5, 5, 1], [17, 7.5], [9.5, 11.5], [4.2, 17]),
    simbolo: 'M12.300 25C9.500 17 14 10.500 24 10.300C25 20.500 19.500 26.800 12.300 25ZM10.300 28C12.500 22.500 15.500 19 19.800 16',
    fundo: 'M12.300 25C9.500 17 14 10.500 24 10.300C25 20.500 19.500 26.800 12.300 25Z',
    // musgo e um broto
    detalhe: () => [forma(liso([20, 33], [22, 29], [25.5, 29.5], [27, 26], [30.5, 25.5], [30, 30], [25.5, 33]), rampaDe('#6fbf45'), 2), forma(liso([5, 9.5], [6, 5.5], [9.5, 6], [11, 3.5], [14.5, 3.2], [12, 6.5], [8, 9.5]), rampaDe('#6fbf45'), 2), forma(liso([14, 4, 1], [10.8, 2.6], [10, -0.8, 1], [13.4, 0.3]), rampaDe('#9be05f'), 1.5), forma(liso([14, 4, 1], [14.2, 0.6], [18.4, -0.6, 1], [17.6, 2.8]), rampaDe('#9be05f'), 1.5)],
  },
  sombra: {
    contorno: liso([12, 3, 1], [18, 4.5, 1], [24, 2.5, 1], [27, 9, 1], [31.5, 14, 1], [30, 25, 1], [23, 33.5, 1], [12, 32.5, 1], [4, 27, 1], [2.5, 15, 1], [7.5, 10, 1]), face: liso([12.3, 4.2, 1], [18, 5.8, 1], [23.5, 3.8, 1], [20, 9, 1], [11, 10, 1], [4, 15.5, 1], [8.5, 10.6, 1]),
    simbolo: 'M21.500 10.500C14.500 9 10 13.500 10.300 19C10.700 25 17 28.800 23.300 25.300C17.500 24.500 15 16.500 21.500 10.500Z',
    detalhe: (c) => [chapa('M23.500 14L24.300 16.200L26.500 17L24.300 17.800L23.500 20L22.700 17.800L20.500 17L22.700 16.200Z', c), risco('M5 22L8 24.500L7.500 28M27.500 11L26 13.500', mistura(c, '#0b0616', 0.75), 0.9)],
  },
}

const prontas = new Map<Runa, string>()
/** O sulco é fundo: sombra na borda de cima, luz na de baixo e a cor acesa lá dentro, que vaza para a pedra. */
function desenhar(runa: Runa) {
  const { contorno, face, simbolo, fundo = simbolo, detalhe } = PEDRA[runa]
  const cor = COR_ELEMENTO[runa]
  const pedra = mistura('#74839a', cor, 0.2)
  const formas: Forma[] = [
    forma(contorno, [mistura(pedra, '#120c1c', 0.82), mistura(pedra, '#1a1230', 0.6), mistura(pedra, '#1f1838', 0.38), pedra, mistura(pedra, '#ffffff', 0.45)], 9), chapa(face, mistura(pedra, '#ffffff', 0.28), 0.75),
    ...([[7, 19, 0.9], [26.5, 21, 0.7], [20.5, 30.3, 0.8], [8.6, 12.6, 0.6]] as const).map(([x, y, r]) => chapa(bola(x, y, r, r * 0.7), mistura(pedra, '#1a1230', 0.5))),
    ...[8, 6, 4.4].map((l) => risco(simbolo, cor, l, 0.16)),
    risco(simbolo.replace(/-?\d*\.?\d+ -?\d*\.?\d+/g, (p) => { const [x, y] = p.split(' ').map(Number); return `${x! + 0.5} ${y! + 0.9}` }), mistura(pedra, '#ffffff', 0.65), 3, 0.9),
    risco(simbolo, '#140d20', 3.1), ...(fundo ? [chapa(fundo, mistura(cor, '#140d20', 0.72))] : []), risco(simbolo, cor, 1.7), risco(simbolo, mistura(cor, '#ffffff', 0.75), 0.6),
    ...detalhe(cor),
  ]
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="195" viewBox="0 -2 36 39">${emSvg(formas)}</svg>`)}`
}

/** Pedra com o símbolo entalhado e aceso por dentro. */
export function PedraRuna({ runa, className, enfeite }: { runa: Runa; className?: string; /** O nome já está escrito ao lado. */ enfeite?: boolean }) {
  let src = prontas.get(runa)
  if (!src) prontas.set(runa, src = desenhar(runa))
  return <img src={src} alt={enfeite ? '' : NOME_RUNA[runa]} draggable={false} decoding="sync" className={cn('shrink-0 object-contain', className)} />
}
