import { Container } from 'pixi.js'
import { ACO } from '../aluno/cores'
import { bola, chapa, forma, risco, tubo, type Forma, type Rampa } from '../aluno/pincel'
import { juntar, Membro, momento, type Dupla, type Folha } from '../chefe/montagem'
import { liso } from '../chefe/formas'
import { montar, sombra, TINTA, type Figura } from '../tracos'

/** O mesmo tamanho de traço dos alunos e dos chefes. */
const ESCALA = 1.9
export const OSSO: Rampa = ['#4a2430', '#a67458', '#dcb886', '#fff0c8', '#ffffff']
export const LATAO: Rampa = ['#3b1a1c', '#7d4a1f', '#b97a2c', '#eab54e', '#ffe9a3']
export const MADEIRA: Rampa = ['#26121c', '#54301f', '#7f4c2a', '#b0713c', '#dba466']
export const FERRO: Rampa = ['#161a2c', '#2f3c54', '#4b5f78', '#748ca3', '#b4cbd6']

/** O que a cena pede da figura neste quadro: tudo de 0 a 1, menos o tempo e a fase do passo. */
export interface Pose { t: number; andando: number; fase: number; feitico: number; recua: number; ataca: number; queda: number }
interface Medidas { altura: number; raio: number; ponta: { x: number; y: number }; /** Zero não faz sombra. */ sombra: number }

/** Junta as partes e as move a cada quadro. As medidas já são as da cena, as mesmas que dão lugar à figura na fila. */
export function erguer(partes: Dupla[], m: Medidas, mover: (e: Pose, tudo: Container) => void, soltas: Container[] = []): Figura {
  const e: Pose = { t: 0, andando: 0, fase: 0, feitico: 0, recua: 0, ataca: 0, queda: 0 }
  const tudo = juntar(partes)
  if (soltas.length) tudo.addChild(...soltas)
  const braco = new Container()
  let raiz: Container | null = null
  tudo.onRender = () => {
    Object.assign(e, momento(raiz!, braco))
    mover(e, tudo)
    for (const p of partes) p.copiar()
  }
  const u = (v: number) => v / ESCALA
  const figura = montar([...(m.sombra ? [sombra(u(m.sombra))] : []), tudo], ESCALA, u(m.altura), u(m.raio), { x: u(m.ponta.x), y: u(m.ponta.y) }, {
    braco,
    passo: (k, forca) => { e.fase = k; e.andando = forca },
    quadro: (t) => { e.t = t },
  })
  raiz = figura.raiz
  return figura
}

/** Peça desenhada em volta do 0,0 e presa em (x, y). */
export function solta<N extends string>(f: Folha<N>, nome: N, x: number, y: number) {
  const m = new Membro(f[nome], 0, 0)
  m.cor.position.set(x, y)
  return m
}

/** Olho grande e aceso. `olhar` leva a pupila: negativo é para a esquerda, onde está o grupo. */
export const olhao = (x: number, y: number, rx: number, ry: number, fundo: string, iris: string, olhar = -0.28, fenda = false): Forma[] => [
  chapa(bola(x, y, rx + 0.75, ry + 0.75), TINTA),
  chapa(bola(x, y, rx, ry), fundo), chapa(bola(x + rx * olhar * 0.6, y + ry * 0.12, rx * 0.74, ry * 0.78), iris), chapa(bola(x + rx * olhar * 0.6, y + ry * 0.45, rx * 0.5, ry * 0.36), '#ffffff', 0.35),
  chapa(bola(x + rx * olhar, y, rx * (fenda ? 0.17 : 0.36), ry * (fenda ? 0.74 : 0.5)), TINTA),
  chapa(bola(x + rx * (olhar + 0.38), y - ry * 0.42, Math.min(rx, ry) * 0.24), '#ffffff'),
]
/** Pálpebra ou sobrancelha pesada, para a cara ficar brava. */
export const cenho = (x0: number, y0: number, x1: number, y1: number, r: Rampa, grosso = 1.5) => forma(tubo([x0, y0, grosso * 0.6], [(x0 + x1) / 2, (y0 + y1) / 2 - 0.5, grosso], [x1, y1, grosso * 0.8]), r, 2)
/** Presa com a raiz em (x, y); altura negativa aponta para cima. */
export const presa = (x: number, y: number, h: number, l = 1.3) => forma(liso([x - l, y, 1], [x - l * 0.7, y + h * 0.55], [x + l * 0.1, y + h, 1], [x + l * 0.8, y + h * 0.5], [x + l, y, 1]), OSSO, 2)
/** Bota que olha para a esquerda, com a sola no chão quando presa a `h` de altura. */
export const perninha = (calca: Rampa, bota: Rampa, h: number, w = 2.6): Forma[] => [
  forma(tubo([0, -1, w], [0, h - 3.5, w * 0.86]), calca, 3),
  forma(liso([-w * 1.05, h - 5.5, 1], [w * 1.05, h - 5.5, 1], [w * 1.25, h - 2.5], [w * 1.2, h, 1], [-w * 2.2, h, 1], [-w * 2.3, h - 1.8], [-w * 1.5, h - 3]), bota, 3),
  risco(`M${-w * 2} ${h - 0.7}L${w * 1.05} ${h - 0.7}`, bota[1], 0.7),
]
/** Dois pés que andam; parados, ficam retos. */
export function pisar({ fase, andando, queda }: Pose, tras: Membro, frente: Membro, abre = 0.7) {
  tras.cor.rotation = Math.sin(fase) * abre * andando - queda * 0.5
  frente.cor.rotation = -Math.sin(fase) * abre * andando + queda * 0.5
  return -Math.abs(Math.cos(fase)) * 1.4 * andando
}
export const rebite = (x: number, y: number, r = 0.9) => forma(bola(x, y, r), ACO, 1)
