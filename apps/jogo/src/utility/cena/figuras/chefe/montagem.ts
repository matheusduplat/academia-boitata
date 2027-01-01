import { Container, ImageSource, MeshPlane, Rectangle, Sprite, Texture, type PlaneGeometry } from 'pixi.js'
import { chapa, forma, medir, pintar, type Forma, type Rampa } from '../aluno/pincel'
import { FOGO } from '../aluno/cores'
import { levar } from './formas'

interface Peca { cor: Texture; borda: Texture | null; x: number; y: number }
export type Folha<N extends string = string> = Record<N, Peca>

/** Pontos da textura por unidade do desenho: o bastante para o chefe na tela cheia, sem pesar no celular. */
const NITIDEZ = 4
const LARGURA = 256
const folhas = new Map<string, Folha>()
/** Uma Ruína inteira com folga; a folha que sai daqui some da memória quando ninguém mais a usa. */
const GUARDADAS = 8

/** Pinta o monstro uma vez, numa imagem só; cada um tem a sua, guardada para a próxima luta. */
export function folhaDe<N extends string>(chave: string, desenhar: () => Record<N, Forma[]>): Folha<N> {
  const pronta = folhas.get(chave)
  if (pronta) {
    folhas.delete(chave)
    folhas.set(chave, pronta)
    return pronta as Folha<N>
  }
  const pecas = desenhar()
  const itens = (Object.keys(pecas) as N[]).flatMap((nome) => {
    const formas = pecas[nome]
    const caixa = medir(formas)
    return (formas.some((f) => f.rampa && !f.semBorda) ? [true, false] : [false]).map((borda) => ({ nome, formas, borda, caixa, x: 0, y: 0 }))
  }).sort((a, b) => b.caixa.h - a.caixa.h)
  let [x, y, linha] = [0, 0, 0]
  for (const i of itens) {
    if (x + i.caixa.w > LARGURA) { x = 0; y += linha; linha = 0 }
    i.x = x
    i.y = y
    x += i.caixa.w + 1
    linha = Math.max(linha, i.caixa.h + 1)
  }
  const tela = document.createElement('canvas')
  tela.width = LARGURA * NITIDEZ
  tela.height = (y + linha) * NITIDEZ
  const g = tela.getContext('2d')!
  for (const { formas, borda, caixa, x, y } of itens) {
    g.setTransform(NITIDEZ, 0, 0, NITIDEZ, (x - caixa.x) * NITIDEZ, (y - caixa.y) * NITIDEZ)
    pintar(g, formas, borda)
  }
  const fonte = new ImageSource({ resource: tela, resolution: NITIDEZ, autoGenerateMipmaps: true, scaleMode: 'linear' })
  const folha = {} as Folha<N>
  for (const { nome, borda, caixa, x, y } of itens) {
    const textura = new Texture({ source: fonte, frame: new Rectangle(x, y, caixa.w, caixa.h) })
    const p = (folha[nome] ??= { cor: textura, borda: null, x: caixa.x, y: caixa.y })
    p[borda ? 'borda' : 'cor'] = textura
  }
  if (folhas.size >= GUARDADAS) folhas.delete(folhas.keys().next().value!)
  folhas.set(chave, folha)
  return folha
}

/** Tudo o que se mexe tem duas cópias: a cor e o contorno escuro, que fica atrás do corpo todo. */
export interface Dupla { cor: Container; borda: Container; copiar(): void }

/** Uma parte presa num eixo; o que ela leva gira junto. */
export class Membro implements Dupla {
  readonly cor = new Container()
  readonly borda = new Container()
  private readonly presas: Dupla[] = []
  constructor(p: Peca | null, readonly px: number, readonly py: number) {
    for (const [c, textura] of [[this.cor, p?.cor], [this.borda, p?.borda]] as const) {
      c.pivot.set(px, py)
      c.position.set(px, py)
      if (textura) c.addChild(new Sprite({ texture: textura, position: { x: p!.x, y: p!.y } }))
    }
  }
  levar(d: Dupla, atras = false) {
    this.presas.push(d)
    this.cor.addChildAt(d.cor, atras ? 0 : this.cor.children.length)
    this.borda.addChild(d.borda)
    return this
  }
  copiar() {
    for (const p of this.presas) p.copiar()
    const { cor, borda } = this
    borda.position.copyFrom(cor.position)
    borda.scale.copyFrom(cor.scale)
    borda.skew.copyFrom(cor.skew)
    borda.rotation = cor.rotation
    borda.visible = cor.visible
  }
}

export type Dobra = (x: number, y: number) => readonly [number, number]
/** Corpo que ondula inteiro: a pintura é uma só, e a cada quadro só andam os poucos nós da malha. */
export class Malha implements Dupla {
  readonly cor: Container
  readonly borda: Container
  private readonly nos: Float32Array
  private readonly geometria: PlaneGeometry
  constructor(p: Peca, private readonly dobra: Dobra) {
    const malha = new MeshPlane({ texture: p.cor, verticesX: 10, verticesY: 9 })
    this.geometria = malha.geometry as PlaneGeometry
    this.nos = this.geometria.positions.slice()
    for (let i = 0; i < this.nos.length; i += 2) { this.nos[i]! += p.x; this.nos[i + 1]! += p.y }
    this.cor = malha
    const borda = new MeshPlane({ texture: p.borda!, verticesX: 10, verticesY: 9 })
    borda.geometry = this.geometria
    this.borda = borda
  }
  copiar() {
    const { nos, geometria } = this
    const onde = geometria.positions
    for (let i = 0; i < nos.length; i += 2) {
      const [dx, dy] = this.dobra(nos[i]!, nos[i + 1]!)
      onde[i] = nos[i]! + dx
      onde[i + 1] = nos[i + 1]! + dy
    }
    geometria.getBuffer('aPosition').update()
  }
}

const FORA: Rampa = [FOGO[0], FOGO[1], '#e8471c', FOGO[2], '#ffa83a']
/** Línguas de fogo com a base em 0,0 e `k` vezes 20 de altura. */
const lingua = (k: number, ...[fora, meio, dentro]: [string, string, string]): Forma[] => [forma(levar(fora, k, 0, 0), FORA, 3 + k * 2), chapa(levar(meio, k, 0, 0), FOGO[3]), chapa(levar(dentro, k, 0, 0), FOGO[4])]
const INTEIRA = ['M-5 1C-8 -5 -5 -9 -3 -12C-2 -15 0 -17 2 -20C2 -16 4 -13 5.5 -9C7 -5 7 -2 5 1C2 3 -2 3 -5 1Z', 'M-3 1C-5 -4 -2 -7 0 -12C1 -8 4 -6 3.5 -1C3 2 -1 3 -3 1Z', 'M-1.5 1C-2.5 -2 -.5 -4 .3 -6.5C1.5 -4 2.5 -2 1.8 .5C1 2 -.8 2 -1.5 1Z'] as const
const PARTIDA = ['M-5 1C-8 -4 -7 -8 -7 -12C-4 -10 -3 -9 -2 -8C-2 -13 1 -17 5 -20C4 -15 7 -11 7 -6C7 -3 6 0 4 1C1 3 -2 3 -5 1Z', 'M-3 1C-5 -2 -4 -5 -4 -7C-2 -5 -1 -5 0 -5C0 -9 1 -11 3 -13C3 -9 5 -6 4 -2C3 2 -1 3 -3 1Z', 'M-1.5 1C-2 -1 0 -3 1.5 -6C2.5 -3 2.5 -1 1.8 .5C1 2 -.8 2 -1.5 1Z'] as const
/** Duas chamas, em tamanho miúdo e grande, para o contorno não engrossar quando estica. */
export const LINGUAS = {
  lingua1: lingua(0.8, ...INTEIRA), lingua2: lingua(0.8, ...PARTIDA), grande1: lingua(1.8, ...INTEIRA), grande2: lingua(1.8, ...PARTIDA),
  brasa: [chapa('M0 -2.2C.8 -.8 1.6 0 0 1.6C-1.6 0 -.8 -.8 0 -2.2Z', FOGO[3]), chapa('M0 -1C.4 -.2 .7 .1 0 .8C-.7 .1 -.4 -.2 0 -1Z', FOGO[4])],
}

/** Uma chama viva: a pintura não muda, só estica, inclina e volta. */
export class Chama implements Dupla {
  readonly cor: Sprite
  readonly borda: Sprite
  private readonly k: number
  constructor(f: Folha<Exclude<keyof typeof LINGUAS, 'brasa'>>, readonly x: number, readonly y: number, alto: number, readonly giro: number, private readonly i: number) {
    const p = f[`${alto > 22 ? 'grande' : 'lingua'}${i % 2 ? 2 : 1}`]
    this.k = alto / (alto > 22 ? 36 : 16)
    this.cor = new Sprite({ texture: p.cor, pivot: { x: -p.x, y: -p.y }, position: { x, y } })
    this.borda = new Sprite({ texture: p.borda!, pivot: { x: -p.x, y: -p.y }, position: { x, y } })
  }
  /** `forca` 1 é a espera; 0 apaga. */
  arder(t: number, forca: number, vento = 0) {
    const { cor, i, k } = this
    const pulo = 1 + Math.sin(t * 8.3 + i * 2.1) * 0.14 + Math.sin(t * 13.7 + i * 1.3) * 0.07
    cor.scale.set(k * (0.94 + Math.sin(t * 7.1 + i) * 0.08) * Math.min(1.25, forca), k * pulo * forca)
    cor.skew.x = Math.sin(t * 4.7 + i * 0.9) * 0.2 + vento
    cor.rotation = this.giro
  }
  copiar() {
    const { cor, borda } = this
    borda.position.copyFrom(cor.position)
    borda.scale.copyFrom(cor.scale)
    borda.skew.copyFrom(cor.skew)
    borda.rotation = cor.rotation
  }
}

/** Fagulhas ou gotas que sobem em volta do chefe e recomeçam. */
export class Soltas {
  readonly cor = new Container()
  constructor(p: Peca, private readonly de: readonly (readonly [x: number, y: number, k: number])[], private readonly sobe: number) {
    for (const [, , k] of de) this.cor.addChild(new Sprite({ texture: p.cor, pivot: { x: -p.x, y: -p.y }, scale: k }))
  }
  andar(t: number, forca: number) {
    this.de.forEach(([x, y, k], i) => {
      const p = (t * (0.32 + (i % 3) * 0.07) + i * 0.37) % 1
      const s = this.cor.children[i]!
      s.position.set(x + Math.sin(p * 5 + i * 2) * 4, y - p * this.sobe * (0.7 + forca * 0.3))
      s.alpha = Math.min(1, Math.sin(p * Math.PI) * 1.4 * Math.min(1, forca))
      s.scale.set(k * (1.1 - p * 0.5))
    })
  }
}

/** O que a cena está fazendo com o chefe agora, lido do que ela mesma move: assim nada fica preso quando ela pula ou para. */
export function momento(raiz: Container, braco: Container) {
  const feitico = Math.min(1, Math.max(0, -raiz.y / 12))
  const giro = feitico > 0 ? 0 : braco.rotation
  const achatado = 1 - raiz.scale.y / raiz.scale.x
  return { feitico, recua: Math.min(1, Math.max(0, giro)), ataca: Math.min(1, Math.max(0, -giro)), queda: achatado > 0.04 ? Math.min(1, achatado / 0.69) : 0 }
}
/** 0 antes de `a`, 1 depois de `b`, sem quina no meio. */
export const suave = (a: number, b: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k) }

/** Liga as partes na ordem, com os contornos todos atrás. */
export function juntar(partes: Dupla[]) {
  const c = new Container()
  c.addChild(...partes.map((p) => p.borda), ...partes.map((p) => p.cor))
  return c
}
