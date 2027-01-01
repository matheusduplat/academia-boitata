import type { Elemento } from '@boitata/combate'
import { bola, chapa, forma, mistura, rampaEntre, risco, tubo, type Forma, type Rampa } from './aluno/pincel'
import { liso } from './chefe/formas'
import { folhaDe, Malha, Soltas } from './chefe/montagem'
import { erguer, solta } from './monstros/base'
import { TINTA, type Figura } from './tracos'

/** Pelo claro e escuro, íris e o enfeite que mostra o elemento. */
const JEITO: Record<Elemento, { claro: string; escuro: string; iris: string; ponta: string; solta: Forma[]; testa: Forma[] }> = {
  fogo: { claro: '#ff9a45', escuro: '#d9421f', iris: '#c2321a', ponta: '#ffe07a', solta: [chapa('M0 -2.800C1 -1 2 0 0 2C-2 0 -1 -1 0 -2.800Z', '#ffc33d')], testa: [chapa(liso([0, -3, 1], [1.7, 0], [0, 1.9], [-1.7, 0]), '#ffe07a')] },
  agua: { claro: '#79c8ff', escuro: '#2766c0', iris: '#1c4fa8', ponta: '#e4f8ff', solta: [chapa(bola(0, 0, 1.6), '#bfeaff', 0.9), chapa(bola(-0.5, -0.5, 0.5), '#ffffff')], testa: [chapa(liso([0, -2.8, 1], [1.6, 0.4], [0, 1.9], [-1.6, 0.4]), '#e4f8ff')] },
  vento: { claro: '#bff5e2', escuro: '#58b79a', iris: '#2f8f78', ponta: '#ffffff', solta: [risco('M-3 0C-1 -1.500 1 1.500 3 0', '#dcfff2', 0.9)], testa: [risco('M-2.200 1C-2.200 -2 2 -2.200 1.600 0C1.300 1.400 -.3 1 0 0', '#3f9c84', 0.8)] },
  vida: { claro: '#a9e66b', escuro: '#4c9a35', iris: '#2f7a28', ponta: '#f4ffce', solta: [chapa(liso([-2, 1, 1], [-0.5, -1.8], [2.2, -1.6, 1], [1, 1.2]), '#9be05f')], testa: [chapa(liso([0, 1.8, 1], [-2.4, 0], [-2.2, -2.4, 1], [0, -0.6]), '#3f8a34'), chapa(liso([0, 1.8, 1], [2.4, 0], [2.2, -2.4, 1], [0, -0.6]), '#3f8a34')] },
  sombra: { claro: '#a583ea', escuro: '#4a2a86', iris: '#5a1fae', ponta: '#efd6ff', solta: [chapa('M0 -2.200L.7 -.7L2.200 0L.7 .7L0 2.200L-.7 .7L-2.200 0L-.7 -.7Z', '#d9bcff')], testa: [chapa('M1.400 -2.400C-1.600 -2.600 -2.600 1.400 .8 2C-.6 .8 -.5 -1.400 1.400 -2.400Z', '#f3e2ff')] },
  neutro: { claro: '#ffe3a0', escuro: '#c9893a', iris: '#8a4f1c', ponta: '#fffbe8', solta: [chapa('M0 -2L.6 -.6L2 0L.6 .6L0 2L-.6 .6L-2 0L-.6 -.6Z', '#fff4b5')], testa: [chapa('M0 -2.400L.7 -.7L2.400 0L.7 .7L0 2.400L-.7 .7L-2.400 0L-.7 -.7Z', '#ffffff')] },
}
const mover = (formas: Forma[], x: number, y: number) => formas.map((f) => { let par = 1; return { ...f, d: f.d.replace(/-?\d*\.?\d+/g, (v) => ` ${(Number(v) + ((par ^= 1) ? y : x)).toFixed(2)}`) } })

/** Raposinha encantada, no elemento da primeira runa; flutua e olha para a direita. */
export function desenharCriatura(elemento: Elemento): Figura {
  const f = folhaDe(`raposinha-${elemento}`, () => {
    const { claro, escuro, iris, ponta, solta: fagulha, testa } = JEITO[elemento]
    const pelo = rampaEntre(claro, escuro)
    const longe = pelo.map((c) => mistura(c, '#1c0820', 0.25)) as unknown as Rampa
    const meia = rampaEntre(mistura(escuro, '#1c0820', 0.25), mistura(escuro, '#1c0820', 0.6))
    const neve: Rampa = [mistura(escuro, '#1c0820', 0.5), mistura(escuro, ponta, 0.4), mistura(claro, ponta, 0.55), ponta, '#ffffff']
    const pata = (r: Rampa): Forma[] => [forma(tubo([0, 0, 2], [0.4, 4, 1.7], [0.8, 6.2, 1.5]), r, 2.5), forma(tubo([0.5, 4.6, 1.6], [0.8, 6.2, 1.6], [1.7, 6.8, 1.5]), meia, 2)]
    return {
      // cauda enorme de ponta clara
      cauda: [
        forma(liso([0, 2], [-6, 2.5], [-13, -1], [-17, -9], [-15.5, -17], [-10, -25, 1], [-10.5, -19], [-5.5, -15], [-3, -8], [2, -3]), pelo, 5),
        forma(liso([-16.8, -9.5, 1], [-17.3, -14], [-14.5, -20], [-10, -25, 1], [-10.5, -19], [-6.5, -16.2, 1], [-9, -14.5, 1], [-10, -11.5, 1], [-13, -12, 1]), neve, 3), risco('M-4 -1.500C-9 -3 -11.500 -6 -12 -9', pelo[2], 0.9),
      ],
      pataT: pata(longe), pataF: pata(pelo),
      corpo: [
        forma(liso([-10, -3], [-9.5, -9], [-3, -11], [5, -12], [10, -8], [9.5, -1.5], [4, 1.8], [-5, 1.6]), pelo, 5),
        // peito peludo
        forma(liso([3.5, -11, 1], [2, -6], [3, -2.5, 1], [5, -2.5], [6.3, 1.5, 1], [8, -1.5], [10.8, -2, 1], [11.5, -7], [10, -12, 1]), neve, 3),
      ],
      cabeca: [
        forma(liso([3.5, -9, 1], [5, -15], [10, -21, 1], [11.5, -14], [9.5, -7, 1]), longe, 3), chapa(liso([6, -10, 1], [7, -14], [9.4, -17.6, 1], [9.8, -13], [8.5, -9, 1]), meia[3]),
        forma(liso([-8.5, -5, 1], [-10, -13], [-7.5, -21, 1], [-1.5, -15], [1, -9, 1]), pelo, 3), chapa(liso([-6.8, -8, 1], [-7.6, -13], [-6.6, -17.5, 1], [-3, -13], [-1.6, -9.5, 1]), meia[3]),
        // bochechas soltas dos lados e focinho curto
        forma(liso([-9.5, -6], [-11, -0.5], [-14, 5.2, 1], [-8.5, 5.2], [-3, 6.4], [4, 6.6], [9, 4.6], [13.6, 1.5], [12.5, -1.5], [10.5, -5], [5, -10.5], [-3, -11]), pelo, 5),
        chapa(liso([-10.2, 2.6, 1], [-5, 2.4], [0, 1.4], [5, 2.2], [9, -0.8], [12.8, 0], [12.9, 1.8], [8.6, 4.2], [4, 5.9], [-3, 5.5], [-8.5, 4.5], [-12.3, 4.6, 1]), ponta, 0.95),
        // olhos grandes, como os dos alunos
        ...([[-1.6, 2.9, 3.6], [7, 2.3, 3.3]] as const).flatMap(([x, rx, ry]) => [chapa(bola(x, -1.8, rx + 0.6, ry + 0.6), TINTA), chapa(bola(x, -1.8, rx, ry), '#ffffff'), chapa(bola(x + 0.5, -1.5, rx * 0.78, ry * 0.84), iris), chapa(bola(x + 0.6, -1.7, rx * 0.42, ry * 0.52), TINTA), chapa(bola(x + 1.3, -3.2, rx * 0.3), '#ffffff'), chapa(bola(x - 0.5, 0, rx * 0.17), '#ffffff', 0.85)]),
        chapa(bola(12.7, -0.7, 1.5, 1.2), TINTA), chapa(bola(12.4, -1.1, 0.45), '#ffffff', 0.8), risco('M12.300 .8C11.600 2.700 9.500 3 8.300 2.200', TINTA, 0.8), chapa(bola(-5.3, 2.3, 1.7, 1), '#ff8a7a', 0.5),
        ...mover(testa, 2.6, -7.4),
      ],
      piscada: [chapa(bola(-1.6, -1.8, 3.6, 4.3), pelo[3]), chapa(bola(7, -1.8, 3, 4), pelo[3]), risco('M-4.400 -1.200C-2.800 .6 -.4 .6 1.200 -1.200M4.800 -1.200C6.200 .5 8 .5 9.300 -1.200', TINTA, 1)],
      solta: fagulha,
    }
  })
  const onda = { t: 0, forca: 0, queda: 0 }
  // A cauda balança mais quanto mais longe do corpo.
  const malha = new Malha(f.cauda, (x, y) => {
    const k = Math.min(1, Math.hypot(x, y) / 27)
    return [Math.sin(onda.t * 3.6 - k * 2) * 3.2 * k * k - onda.forca * 3 * k, Math.sin(onda.t * 3.6 - k * 2 + 0.8) * 1.8 * k * k + (onda.queda * 9 + onda.forca * 5) * k]
  })
  malha.cor.position.set(-8, -3)
  malha.borda.position.set(-8, -3)
  const [pT1, pT2, corpo, pF1, pF2, cabeca] = [solta(f, 'pataT', -3, 0), solta(f, 'pataT', 9.3, -0.5), solta(f, 'corpo', 0, 0), solta(f, 'pataF', -8, 0), solta(f, 'pataF', 3.6, 0), solta(f, 'cabeca', 7, -11)]
  const piscada = solta(f, 'piscada', 0, 0)
  cabeca.levar(piscada)
  const fagulhas = new Soltas(f.solta, [[-18, -2, 0.9], [-9, 6, 0.8], [3, 7, 0.9], [14, 4, 0.7]], 22)
  return erguer([malha, pT1, pT2, corpo, pF1, pF2, cabeca], { altura: 84, raio: 26, ponta: { x: 38, y: -46 }, sombra: 19 }, (e, tudo) => {
    const { t } = e
    Object.assign(onda, { t, forca: Math.max(e.andando, e.ataca), queda: e.queda })
    tudo.y = -13 + Math.sin(t * 3) * 1.5 - e.feitico * 2
    tudo.rotation = Math.sin(t * 1.6) * 0.03 - e.feitico * 0.12 - e.recua * 0.1 + e.ataca * 0.16
    cabeca.cor.rotation = Math.sin(t * 2.2) * 0.06 - e.feitico * 0.15 + e.queda * 0.3
    cabeca.cor.y = -11 + Math.sin(t * 3 - 0.6) * 0.5
    piscada.cor.visible = t % 3.3 < 0.12 || e.queda > 0.2
    // Parada, nada no ar; andando, galopa.
    const galope = (fase: number, nada: number) => Math.sin(t * 3 + nada) * 0.1 * (1 - e.andando) + Math.sin(e.fase + fase) * 0.8 * e.andando
    pF1.cor.rotation = 0.25 + galope(0, 0) + e.ataca * 0.5
    pT1.cor.rotation = 0.05 + galope(0.5, 0.6) + e.ataca * 0.5
    pF2.cor.rotation = 0.1 + galope(Math.PI, 1.6) - e.ataca * 0.8 - e.feitico * 0.5
    pT2.cor.rotation = -0.15 + galope(Math.PI + 0.5, 2.2) - e.ataca * 0.8 - e.feitico * 0.5
    fagulhas.andar(t, 1 - e.queda)
  }, [fagulhas.cor])
}
