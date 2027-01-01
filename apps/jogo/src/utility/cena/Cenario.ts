import { Container, Graphics, type Sprite } from 'pixi.js'
import { paisagemDe } from './cenarios'
import { quantosArcos } from './cenarios/paisagem'
import { desenharPiso } from './cenarios/piso'
import { brilho, vinheta } from './efeitos'
import { menosAnimacao } from '../animacao'

/** Fundo, chão, luzes e poeira. Rola enquanto o grupo caminha. */
export class Cenario {
  /** Tudo o que fica atrás dos personagens. */
  readonly fundo = new Container()
  /** Escurece as bordas, na frente dos personagens. */
  readonly frente = new Container()
  /** Distância já percorrida. */
  private percurso = 0
  /** Índice da Ruína em cena. */
  private ruina = 0
  private largura = 0
  private trechos: { parede: Container; luzes: Container; corredores: { x: number; olhar: (lado: number) => void }[] }[] = []
  private piso = new Graphics()
  private longe: Graphics[] = []
  private poeira: { s: Sprite; x: number; y: number; v: number }[] = []
  private luzes: { quadro: (t: number) => void; halo: Sprite }[] = []

  constructor(private altura: number, private chao: number) {}

  redimensionar(largura: number) {
    this.largura = largura
    this.montar()
  }

  mudarPara(ruina: number) {
    if (ruina === this.ruina) return
    this.ruina = ruina
    if (this.largura) this.montar()
  }

  private montar() {
    for (const c of [this.fundo, this.frente]) for (const f of c.removeChildren()) f.destroy({ children: true })
    this.luzes = []
    this.poeira = []
    const { largura: L, altura: A, chao } = this
    const paisagem = paisagemDe(this.ruina)
    const { luz: peca } = paisagem
    const arcos = quantosArcos(L)
    const desenho = paisagem.parede(L, chao)
    const horizonte = paisagem.horizonte?.(L, chao)
    this.longe = horizonte ? [horizonte, new Graphics(horizonte.context)] : []
    // Dois trechos iguais lado a lado cobrem a tela em qualquer ponto do percurso.
    this.trechos = [0, 1].map((n) => {
      const parede = new Container()
      const luzes = new Container()
      parede.addChild(n ? new Graphics(desenho.context) : desenho)
      const corredores = Array.from({ length: paisagem.corredor ? arcos : 0 }, (_, i) => {
        const x = (L * (i + 0.5)) / arcos
        const { corredor, olhar } = paisagem.corredor!(L, chao, i % 2 === 1)
        corredor.x = x
        const fundo = brilho('#5fd0d8', 190, 0.2)
        fundo.position.set(x, chao - 70)
        parede.addChild(corredor)
        luzes.addChild(fundo)
        return { x, olhar }
      })
      for (let i = 0; i < arcos; i++) {
        const x = (L * i) / arcos
        const { luz, quadro } = peca.desenhar(chao)
        luz.position.set(x, peca.y(chao))
        const halo = brilho(peca.cor, peca.tamanho, 0.5)
        halo.position.set(x, peca.brilhoY(chao))
        const noChao = brilho(peca.cor, 260, 0.34)
        noChao.position.set(x, chao + 34)
        noChao.height = 90
        this.luzes.push({ quadro, halo })
        parede.addChild(luz)
        luzes.addChild(halo, noChao)
      }
      return { parede, luzes, corredores }
    })
    this.piso = new Graphics()
    const luzes = new Container()
    for (const t of this.trechos) luzes.addChild(t.luzes)
    for (const c of [...(paisagem.ceu?.(L, chao) ?? []), ...this.longe, ...this.trechos.map((t) => t.parede), this.piso, luzes]) this.fundo.addChild(c)
    this.frente.addChild(vinheta(L, A))
    for (let i = 0; i < 26; i++) {
      const s = brilho(i % 3 ? '#ffd9a0' : '#a8f0ee', 5 + Math.random() * 7, 0.6)
      this.poeira.push({ s, x: Math.random() * L, y: Math.random() * A, v: 5 + Math.random() * 10 })
      luzes.addChild(s)
    }
    this.acalmar(menosAnimacao())
    this.rolar(0)
  }

  /** Sem animação, a poeira parada no ar só sujaria a cena. */
  acalmar(sim: boolean) {
    for (const { s } of this.poeira) s.visible = !sim
  }

  /** A parede anda junto e o chão, mais perto, corre mais. */
  rolar(dx: number) {
    this.percurso += dx
    const L = this.largura
    const base = this.percurso % L
    this.trechos.forEach(({ parede, luzes, corredores }, n) => {
      parede.x = luzes.x = n * L - base
      for (const c of corredores) c.olhar(((parede.x + c.x) / L) * 2 - 1)
    })
    // O horizonte quase não se mexe.
    const longe = (this.percurso * 0.22) % L
    this.longe.forEach((g, n) => { g.x = n * L - longe })
    desenharPiso(this.piso, L, this.altura, this.chao, this.percurso, paisagemDe(this.ruina).piso)
  }

  /** Chamas tremulam e a poeira sobe. */
  quadro(t: number) {
    this.luzes.forEach(({ quadro, halo }, i) => {
      quadro(t + i * 3)
      halo.alpha = 0.46 + Math.sin(t * 7 + i * 2) * 0.05 + Math.sin(t * 13 + i) * 0.03
    })
    for (const m of this.poeira) {
      const y = this.altura - ((m.v * t + m.y) % this.altura)
      m.s.position.set((((m.x - this.percurso * 1.2) % this.largura) + this.largura) % this.largura + Math.sin(t * 0.6 + m.y) * 16, y)
    }
  }
}
