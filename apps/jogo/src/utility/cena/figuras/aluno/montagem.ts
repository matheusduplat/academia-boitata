import { Container, ImageSource, Rectangle, Sprite, Texture } from 'pixi.js'
import { cabeloDeTras, enfeiteDeTras, frente, olhos, olhosFechados, rosto, tranca } from './cabeca'
import type { Visual } from './cores'
import { arma, bracoDaArma, capa, ombro, outroBraco, pernaDaFrente, pernaDeTras, tronco } from './corpo'
import { medir, pintar, type Forma } from './pincel'

const PECAS = {
  capa, cabelo: (v: Visual) => [...enfeiteDeTras(v), ...cabeloDeTras(v)], tranca, outroBraco, pernaDeTras, pernaDaFrente, tronco, cabeca: (v: Visual) => [...rosto(v)], olhos, olhosFechados, frente, ombro, arma, braco: bracoDaArma,
} satisfies Record<string, (v: Visual) => Forma[]>
export type NomeDaPeca = keyof typeof PECAS
interface Peca { cor: Texture; borda: Texture | null; x: number; y: number }
export type Folha = Partial<Record<NomeDaPeca, Peca>>

/** Pontos da textura por unidade do desenho: nítido na ficha, que é onde o aluno aparece maior. */
const NITIDEZ = 6
const LARGURA = 170
const folhas = new Map<string, Folha>()
/** Grupo, prova e ficha com folga; a folha que sai daqui some da memória quando ninguém mais a usa. */
const GUARDADAS = 12

/** Pinta as peças do aluno uma vez, numa imagem só, para a cena desenhar o corpo inteiro de uma vez. */
export function folhaDe(v: Visual, chave: string): Folha {
  const pronta = folhas.get(chave)
  if (pronta) {
    folhas.delete(chave)
    folhas.set(chave, pronta)
    return pronta
  }
  const itens: { nome: NomeDaPeca; formas: Forma[]; borda: boolean; caixa: ReturnType<typeof medir>; x: number; y: number }[] = []
  let [x, y, linha] = [0, 0, 0]
  for (const nome of Object.keys(PECAS) as NomeDaPeca[]) {
    const formas = PECAS[nome](v)
    if (!formas.length) continue
    const caixa = medir(formas)
    for (const borda of formas.some((f) => f.rampa && !f.semBorda) ? [true, false] : [false]) {
      if (x + caixa.w > LARGURA) { x = 0; y += linha; linha = 0 }
      itens.push({ nome, formas, borda, caixa, x, y })
      x += caixa.w + 1
      linha = Math.max(linha, caixa.h + 1)
    }
  }
  const tela = document.createElement('canvas')
  tela.width = LARGURA * NITIDEZ
  tela.height = (y + linha) * NITIDEZ
  const g = tela.getContext('2d')!
  for (const { formas, borda, caixa, x, y } of itens) {
    g.setTransform(NITIDEZ, 0, 0, NITIDEZ, (x - caixa.x) * NITIDEZ, (y - caixa.y) * NITIDEZ)
    pintar(g, formas, borda)
  }
  // Na luta o aluno aparece bem menor que a imagem: sem as versões reduzidas, o contorno serrilha.
  const fonte = new ImageSource({ resource: tela, resolution: NITIDEZ, autoGenerateMipmaps: true, scaleMode: 'linear' })
  const folha: Folha = {}
  for (const { nome, borda, caixa, x, y } of itens) {
    const textura = new Texture({ source: fonte, frame: new Rectangle(x, y, caixa.w, caixa.h) })
    const p = (folha[nome] ??= { cor: textura, borda: null, x: caixa.x, y: caixa.y })
    if (borda) p.borda = textura
    else p.cor = textura
  }
  if (folhas.size >= GUARDADAS) folhas.delete(folhas.keys().next().value!)
  folhas.set(chave, folha)
  return folha
}

/** Uma parte que gira sozinha, em duas cópias: a cor e o contorno escuro, que fica atrás do corpo todo. */
export class Parte {
  readonly cor = new Container()
  readonly borda = new Container()
  constructor(readonly px: number, readonly py: number) {
    for (const c of [this.cor, this.borda]) { c.pivot.set(px, py); c.position.set(px, py) }
  }
  com(folha: Folha, ...nomes: NomeDaPeca[]) {
    for (const nome of nomes) {
      const p = folha[nome]
      if (!p) continue
      for (const [onde, textura] of [[this.cor, p.cor], [this.borda, p.borda]] as const) {
        if (!textura) continue
        const s = new Sprite(textura)
        s.position.set(p.x, p.y)
        onde.addChild(s)
      }
    }
    return this
  }
  /** Prende outra parte a esta, por baixo do que já existe, e passa a girar com ela. */
  levar(p: Parte) {
    this.cor.addChildAt(p.cor, 0)
    this.borda.addChildAt(p.borda, 0)
    return this
  }
  copiar() {
    this.borda.position.copyFrom(this.cor.position)
    this.borda.skew.copyFrom(this.cor.skew)
    this.borda.rotation = this.cor.rotation
  }
}
