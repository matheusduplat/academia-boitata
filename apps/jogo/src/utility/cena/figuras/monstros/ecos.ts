import type { Materia } from '@boitata/combate'
import { COR_MATERIA } from '@/utility/enumsAndObject/visual'
import { arma, outroBraco, PEGADA } from '../aluno/corpo'
import { ACO, FOGO, OURO, visualDe } from '../aluno/cores'
import { bola, chapa, forma, mistura, rampaDe, risco, tubo, type Forma, type Rampa } from '../aluno/pincel'
import { levar, liso } from '../chefe/formas'
import { folhaDe, Malha, Membro, Soltas } from '../chefe/montagem'
import type { Figura } from '../tracos'
import { erguer, OSSO, solta } from './base'

/** Em volta do capuz, com o pescoço em 0,0: o que cada Mestre usava na cabeça. */
const COROA: Record<Materia, (pano: Rampa, cor: Rampa) => Forma[]> = {
  runas: () => [
    // elmo com crista e asas de aço
    forma(liso([12, -22, 1], [22, -27], [27, -37, 1], [17, -36], [9, -30, 1]), ACO, 3), forma(liso([-12, -22, 1], [-22, -27], [-27, -37, 1], [-17, -36], [-9, -30, 1]), ACO, 3),
    forma(liso([-15.5, -17, 1], [-14, -28], [-6, -35], [1, -36.5], [9, -34.5], [15, -27], [16, -17, 1], [8, -21], [0, -22], [-8, -21]), ACO, 5),
    forma(liso([-2.5, -21, 1], [-3.5, -31], [-1, -43, 1], [3.5, -32], [3, -21, 1]), OURO, 3), ...[-10, 10.5].map((x) => forma(bola(x, -23.5, 1.1), OURO, 1)),
  ],
  elementos: (_, cor) => [
    // chifres em brasa e uma labareda na testa
    forma(tubo([10, -26, 3.6], [19, -30, 3], [21, -39, 2], [17, -46, 0.6]), cor, 3), forma(tubo([-10, -26, 3.8], [-19, -30, 3.2], [-21, -39, 2.1], [-17, -46, 0.6]), cor, 3),
    risco('M-15 -30.500L-13 -26.500M-20.500 -32.500L-17.500 -30M15 -30.500L13 -26.500M20.500 -32.500L17.500 -30', FOGO[3], 1),
    forma(liso([-5, -25], [-5, -32], [0.5, -42, 1], [5, -32], [5, -25], [0, -22.5]), FOGO, 3), chapa(liso([-2, -26], [-2, -30], [0.5, -35, 1], [2.4, -30], [2, -26]), FOGO[4]),
  ],
  alquimia: (pano, cor) => [
    // chapéu pontudo e torto, com fivela
    forma(liso([-12, -24, 1], [-9, -37], [-2, -46], [10, -53], [18, -48, 1], [11, -45], [11, -36], [13, -24, 1], [0, -26.5]), pano, 5),
    forma(liso([-12.4, -23, 1], [0, -25.5], [13.4, -23, 1], [12.5, -29.5, 1], [0, -32], [-11.4, -29.5, 1]), cor, 2.5), forma('M-3.5 -32.5L4 -32.5L4 -25L-3.5 -25Z', OURO, 2), chapa('M-1.3 -30.3L1.800 -30.3L1.800 -27.2L-1.3 -27.2Z', pano[0]),
    forma(liso([-25, -17.5], [-14, -23.5], [0, -25.5], [15, -23.5], [26, -17], [15, -18.5], [0, -20.5], [-14, -18.5]), pano, 3), risco('M6 -40C8 -41.500 9.500 -41.500 11 -41', pano[1], 0.9),
  ],
  invocacao: (_, cor) => [
    // galhada de veado com guizos
    ...[-1, 1].flatMap((l) => [forma(tubo([l * 8, -28, 2.2], [l * 13, -36, 2], [l * 21, -41, 1.7], [l * 24, -50, 0.8]), OSSO, 2), forma(tubo([l * 14, -37, 1.6], [l * 11, -44, 1.3], [l * 12, -50, 0.6]), OSSO, 2), forma(tubo([l * 20, -40.5, 1.5], [l * 26, -41, 1.2], [l * 30, -45, 0.6]), OSSO, 2),
      risco(`M${l * 17} -37.500L${l * 17} -33`, cor[1], 0.9), forma(bola(l * 17, -31.2, 2.3), OURO, 2), risco(`M${l * 17 - 1.4} -30.600L${l * 17 + 1.4} -30.600`, OURO[0], 0.7)]),
    forma(liso([-13, -25, 1], [0, -31, 1], [13, -25, 1], [12.5, -21, 1], [0, -26.5, 1], [-12.5, -21, 1]), cor, 2), forma(bola(0, -28, 2.2), rampaDe('#e0503f'), 2),
  ],
  ilusao: (pano, cor) => [
    // capuz de bufão, de duas pontas e duas cores
    forma(liso([0, -31, 1], [9, -36], [19, -34], [27, -24], [26, -17, 1], [21, -23], [14, -20, 1]), cor, 4), forma(liso([1, -31, 1], [-9, -36], [-19, -34], [-27, -24], [-26, -17, 1], [-21, -23], [-14, -20, 1]), pano, 4),
    forma(bola(26.5, -14.5, 2.8), OURO, 2), forma(bola(-26.5, -14.5, 2.8), OURO, 2), forma(liso([-3.5, -27, 1], [0, -33, 1], [3.5, -27, 1], [0, -21, 1]), OURO, 2),
  ],
}

/** Onde cada arma pesa: o bastante para aparecer inteira ao lado do manto. */
const TAMANHO = 1.15

/** Adversário da Prova de Mestre: a sombra de um Mestre da mesma matéria, com o chapéu e a arma que foram dele. */
export function desenharEco(materia: Materia): Figura {
  const f = folhaDe(`eco-${materia}`, () => {
    const base = COR_MATERIA[materia]
    const cor = rampaDe(base)
    const pano: Rampa = [mistura(base, '#0b0a1c', 0.92), mistura(base, '#12122c', 0.84), mistura(base, '#1a1d3e', 0.74), mistura(base, '#26305a', 0.62), mistura(base, '#7d8fc0', 0.45)]
    const espirito: Rampa = [mistura(base, '#101430', 0.8), mistura(base, '#2b3566', 0.45), mistura(base, '#ffffff', 0.15), mistura(base, '#ffffff', 0.5), '#ffffff']
    const v = visualDe({ id: 'eco', nome: 'Eco', materia })
    const [px, py] = PEGADA[materia]
    const naMao = (formas: Forma[], x: number, y: number) => formas.map((p) => ({ ...p, d: levar(p.d, TAMANHO, -x * TAMANHO, -y * TAMANHO), ...(p.largura && { largura: p.largura * TAMANHO }) }))
    return {
      roda: [
        ...[30, 25].map((r, i) => risco(bola(0, 0, r), base, i ? 0.8 : 1.6, i ? 0.6 : 0.9)),
        ...Array.from({ length: 12 }, (_, i) => { const r = (i * Math.PI) / 6; const em = (k: number, a = 0) => `${(Math.cos(r + a) * k).toFixed(2)} ${(Math.sin(r + a) * k).toFixed(2)}`; return risco(i % 3 ? `M${em(25)}L${em(30, 0.16)}` : `M${em(25, -0.08)}L${em(33)}L${em(25, 0.08)}`, base, 1.2, 0.9) }),
      ],
      manto: [
        forma(liso([-10, -46, 1], [-15, -33], [-19, -17], [-20, -5], [-17, 1, 1], [-13.5, -4], [-9, 2, 1], [-5, -3.5], [0, 3, 1], [4.5, -3.5], [9, 2, 1], [13.5, -4], [18, 0.5, 1], [21, -6], [19.5, -19], [15.5, -34], [11, -46, 1]), pano, 6),
        risco('M-10 -32C-13 -22 -13.500 -14 -12.500 -7M-2.500 -26C-3.500 -17 -3.500 -11 -2 -5M7.500 -28C9 -18 9.500 -11 8.500 -5M14 -32C16 -22 16.500 -15 16 -7', pano[0], 1), risco('M-15.500 -24C-17 -16 -17.500 -11 -17 -6', pano[4], 1, 0.7),
        // a barra se desfaz na cor da matéria
        risco('M-17 -2.500L-13.500 -7L-9 -1.500L-5 -7L0 -.5L4.500 -7L9 -1.500L13.500 -7.500L18 -3', base, 1.3, 0.95),
      ],
      corpo: [
        forma(liso([-9, -50, 1], [-16.5, -46], [-17.5, -39], [-12, -33, 1], [0, -29.5], [13, -33, 1], [18.5, -39], [17.5, -46], [10, -50, 1]), pano, 5), risco('M-16.500 -37C-11 -31.500 -5 -29.800 0 -31.500C5 -29.800 12 -31.500 17.500 -37', base, 1.4),
        // estola com a joia do Mestre
        forma(liso([-5.5, -47, 1], [-3.5, -34], [-5, -15, 1], [-2, -18, 1], [0.5, -15, 1], [1, -34], [0, -47, 1]), cor, 2.5), forma(liso([1.5, -47, 1], [2, -34], [2.5, -15, 1], [5, -18, 1], [8, -15, 1], [6, -34], [6.5, -47, 1]), cor, 2.5), risco('M-3.800 -22L-.5 -22M3.200 -22L6.500 -22M-3.500 -25L-.3 -25M3 -25L6.200 -25', OURO[3], 0.9),
        forma(bola(0.8, -39.5, 4.3), OURO, 2), forma(bola(0.8, -39.5, 2.9), espirito, 2), chapa(bola(-0.1, -40.5, 0.9), '#ffffff'),
      ],
      capuz: [
        forma(liso([-9, 3, 1], [-15, -4], [-16, -15], [-11, -26], [0, -31], [12, -26], [16.5, -15], [15, -4], [9, 3, 1], [0, 5]), pano, 6), risco('M9 -25C14 -19 14.500 -10 12.500 -3', pano[4], 0.9, 0.6),
        forma(liso([-10.5, 0], [-13, -9], [-10.5, -19], [-1, -23.5], [8.5, -19], [11, -9], [8.5, 0], [-1, 3]), cor, 2), chapa(liso([-9.3, -1], [-11.3, -9], [-9, -17.7], [-1, -21.5], [7.2, -17.7], [9.3, -9], [7.2, -1], [-1, 1.6]), '#0a0817'),
        // só os olhos acesos no escuro
        ...[[-6, 3.1], [3, 2.8]].flatMap(([x, r]) => [chapa(bola(x!, -9.5, r! + 1.5, r! * 0.95 + 1.5), base, 0.28), chapa(liso([x! - r!, x! < 0 ? -11.5 : -8.6, 1], [x! + r!, x! < 0 ? -8.6 : -11.5, 1], [x! + r! * 0.6, -6.6], [x! - r! * 0.6, -6.6]), base), chapa(bola(x! - 0.5, -8.3, r! * 0.42, r! * 0.36), '#ffffff')]),
        risco('M-4.500 -2.500C-2.500 -1.200 0 -1.200 2 -2.500', base, 0.9, 0.75),
        ...COROA[materia](pano, cor),
      ],
      braco: [
        forma(liso([2, -5, 1], [-6, -3], [-14, 1, 1], [-15.5, 9, 1], [-11.5, 7], [-9, 11.5, 1], [-3, 8], [4, 5, 1]), pano, 4), risco('M-14.300 2L-15 8.500L-11.500 6.200L-9 10', base, 1.1),
        forma(bola(-18, 5, 3.5, 3.4), espirito, 3), risco('M-20.800 3.500L-18.300 3.300M-21 5.600L-18.400 5.500', espirito[1], 0.6),
      ],
      arma: naMao(arma(v), px, py),
      outro: [
        forma(liso([-3, -5, 1], [5, -3], [12, 3, 1], [13, 11, 1], [9, 8.5], [6, 12, 1], [1, 8], [-4, 4, 1]), pano, 4), risco('M12 4L12.500 10L9 7.500L6.300 10.800', base, 1.1),
        ...(materia === 'runas' ? [] : [forma(liso([11, 4, 1], [14, 2], [19, 3.4], [20, 6], [17, 9], [12.5, 9]), espirito, 3), forma(tubo([17.5, 4.5, 1.2], [20, 1.5, 1.1], [20.5, -1, 0.9]), espirito, 1.5)]),
      ],
      // em Runas o escudo protege; nos outros flutua uma chama da matéria
      posse: materia === 'runas' ? naMao(outroBraco(v).slice(1), 46, 52) : [chapa(bola(0, 0, 6), base, 0.25), forma(liso([0, -7.5, 1], [4, -1.5], [3.2, 3], [0, 4.6], [-3.2, 3], [-4, -1.5]), espirito, 2.5), chapa(liso([0, -3, 1], [1.8, 0.6], [0, 2.8], [-1.8, 0.6]), '#ffffff')],
      fagulha: [chapa('M0 -2.4L.8 -.8L2.400 0L.8 .8L0 2.400L-.8 .8L-2.400 0L-.8 -.8Z', base), chapa(bola(0, 0, 0.8), '#ffffff')],
    }
  })
  const onda = { t: 0, andando: 0, queda: 0 }
  const manto = new Malha(f.manto, (x, y) => {
    const solto = Math.min(1, Math.max(0, (y + 46) / 46))
    return [Math.sin(onda.t * 2.4 + y * 0.1) * 2 * solto + onda.andando * 6 * solto * solto, Math.sin(onda.t * 3.8 + x * 0.24) * 2 * solto * solto - onda.queda * 7 * solto]
  })
  const escudeiro = materia === 'runas'
  const [roda, corpo, capuz, braco, outro, posse] = [solta(f, 'roda', 0, -48), solta(f, 'corpo', 0, 0), solta(f, 'capuz', 0, -48), solta(f, 'braco', -12, -42), solta(f, 'outro', 13, -42), solta(f, 'posse', escudeiro ? -4 : 26, escudeiro ? -26 : -50)]
  const naMao = new Membro(f.arma, 0, 0)
  naMao.cor.position.set(-18, 5)
  // O grupo fica à esquerda, e a arma foi desenhada para quem olha para a direita.
  if (!escudeiro) naMao.cor.scale.x = -1
  braco.levar(naMao, true)
  const fagulhas = new Soltas(f.fagulha, [[-17, -8, 0.9], [-9, -2, 0.7], [18, -6, 1], [12, -20, 0.7], [-22, -28, 0.8], [23, -30, 0.8]], 46)
  const partes = escudeiro ? [roda, outro, manto, corpo, capuz, braco, posse] : [roda, outro, manto, corpo, capuz, posse, braco]
  return erguer(partes, { altura: ALTURA[materia], raio: 44, ponta: { x: -24, y: -84 }, sombra: 40 }, (e, tudo) => {
    const { t } = e
    Object.assign(onda, { t, andando: e.andando, queda: e.queda })
    roda.cor.rotation = t * 0.5
    roda.cor.scale.set(1 + e.feitico * 0.15 - e.queda * 0.4)
    tudo.y = -5 + Math.sin(t * 2) * 2 - e.feitico * 2
    tudo.rotation = Math.sin(t * 1.3) * 0.015 - e.andando * 0.07 + e.recua * 0.06 - e.ataca * 0.1
    capuz.cor.rotation = Math.sin(t * 1.5) * 0.03 - e.ataca * 0.08 + e.feitico * 0.06 + e.queda * 0.3
    capuz.cor.y = -48 + Math.sin(t * 2 - 0.6) * 0.6
    // A cena pede menos giro de quem é alto; aqui a arma sobe e desce de verdade.
    braco.cor.rotation = Math.sin(t * 1.9) * 0.04 + e.recua * 1.5 - e.ataca * 0.9 + e.feitico * 0.45
    naMao.cor.rotation = -braco.cor.rotation * 0.6 - e.ataca * 1.1
    outro.cor.rotation = Math.sin(t * 1.9 + 1) * 0.06 - e.feitico * 0.5
    posse.cor.y = (escudeiro ? -26 : -50) + Math.sin(t * 2.6) * 1.5 - (escudeiro ? 0 : e.feitico * 6)
    posse.cor.x = escudeiro ? -4 + e.recua * 3 - e.ataca * 5 : 26
    posse.cor.scale.set(1 + (escudeiro ? 0 : Math.sin(t * 7) * 0.06 + e.feitico * 0.5))
    fagulhas.andar(t, 1 - e.queda)
  }, [fagulhas.cor])
}
/** O topo do chapéu de cada um, de onde saem os números do dano. */
const ALTURA: Record<Materia, number> = { runas: 178, elementos: 190, alquimia: 202, invocacao: 198, ilusao: 170 }
