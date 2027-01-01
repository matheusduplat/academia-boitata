import type { Elemento, TipoItem } from '@boitata/combate'
import { Container, Graphics, GraphicsContext, Sprite, Texture } from 'pixi.js'
import { menosAnimacao } from '@/utility/animacao'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'

/** O que muda no andamento de uma animação. */
export interface Marcas {
  /** Segue o tempo real, e não o da cena: não congela na parada do golpe. */
  real?: boolean
  /** Movimento forte: termina na hora em que o jogador pede menos animação. */
  forte?: boolean
  /** Continua quando a luta seguinte começa. */
  fica?: boolean
}
export type Animar = (dura: number, passo: (p: number) => void, fim?: () => void, marcas?: Marcas) => void
const FORTE: Marcas = { forte: true }

let luz: Texture | null = null
let penumbra: Texture | null = null
const pintar = (cores: [number, string][], raio0 = 0) => {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const x = c.getContext('2d')!
  const g = x.createRadialGradient(64, 64, raio0, 64, 64, 64)
  for (const [k, cor] of cores) g.addColorStop(k, cor)
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  return Texture.from(c)
}

/** Mancha de luz macia, somada à cena. */
export function brilho(cor: string, diametro: number, alpha: number) {
  luz ??= pintar([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.42)'], [1, 'rgba(255,255,255,0)']])
  const s = new Sprite(luz)
  s.anchor.set(0.5)
  s.setSize(diametro)
  s.tint = cor
  s.alpha = alpha
  s.blendMode = 'add'
  return s
}

export function brilhoEm(cor: string, diametro: number, alpha: number, x: number, y: number) {
  const s = brilho(cor, diametro, alpha)
  s.position.set(x, y)
  return s
}

export function vinheta(L: number, A: number) {
  penumbra ??= pintar([[0, 'rgba(6,14,20,0)'], [0.62, 'rgba(6,14,20,0)'], [1, 'rgba(6,14,20,.62)']])
  const s = new Sprite(penumbra)
  s.position.set(-L * 0.12, -A * 0.16)
  s.setSize(L * 1.24, A * 1.32)
  return s
}

const GRAVIDADE: Record<Elemento, number> = { fogo: -70, agua: 190, vento: -10, vida: -80, sombra: -40, neutro: 120 }

/** Cor de apoio de alguns grãos e com que frequência ela aparece. */
const APOIO: Partial<Record<Elemento, readonly [string, number]>> = { fogo: ['#ffe08a', 0.4], agua: ['#e3f5ff', 0.3], vida: ['#e6ffc7', 0.3], sombra: ['#4b2a7a', 0.5] }
const formas = new Map<string, GraphicsContext>()
/** Cada forma é desenhada uma vez e dividida entre todos os grãos iguais. */
function forma(chave: string, desenhar: (c: GraphicsContext) => void) {
  let c = formas.get(chave)
  if (!c) { c = new GraphicsContext(); desenhar(c); formas.set(chave, c) }
  return new Graphics(c)
}
function grao(elemento: Elemento) {
  const apoio = APOIO[elemento]
  const cor = apoio && Math.random() < apoio[1] ? apoio[0] : COR_ELEMENTO[elemento]
  const g = forma(elemento + cor, (c) => {
    if (elemento === 'fogo') c.moveTo(0, -8).quadraticCurveTo(6, 0, 0, 5).quadraticCurveTo(-6, 0, 0, -8).fill(cor)
    else if (elemento === 'agua') c.moveTo(0, -7).quadraticCurveTo(5, 2, 0, 5).quadraticCurveTo(-5, 2, 0, -7).fill(cor)
    else if (elemento === 'vento') c.moveTo(-9, 0).quadraticCurveTo(0, -6, 9, 0).stroke({ width: 2.4, color: cor, cap: 'round' })
    else if (elemento === 'vida') c.moveTo(0, -7).quadraticCurveTo(8, -2, 0, 7).quadraticCurveTo(-8, -2, 0, -7).fill(cor)
    else if (elemento === 'sombra') c.circle(0, 0, 5).fill(cor)
    else c.moveTo(0, -6).lineTo(2, -2).lineTo(6, 0).lineTo(2, 2).lineTo(0, 6).lineTo(-2, 2).lineTo(-6, 0).lineTo(-2, -2).closePath().fill(cor)
  })
  g.scale.set(0.7 + Math.random() * 0.8)
  return g
}

/** Silhueta do achado, para dar a notícia pela forma e não só pela cor. */
function silhueta(tipo: TipoItem, cor: string) {
  const g = new Graphics()
  const borda = { width: 3, color: '#150f1c', join: 'round', cap: 'round' } as const
  if (tipo === 'cajado') g.moveTo(-17, 27).lineTo(9, -11).stroke({ width: 10, color: '#150f1c', cap: 'round' }).moveTo(-17, 27).lineTo(9, -11).stroke({ width: 5, color: '#c98f63', cap: 'round' })
    .star(15, -19, 5, 14, 8, 0.3).fill(cor).stroke(borda).circle(15, -19, 4).fill('#ffffff')
  else if (tipo === 'manto') g.moveTo(0, -28).quadraticCurveTo(-14, -26, -13, -10).quadraticCurveTo(-26, 2, -26, 26).quadraticCurveTo(-13, 20, 0, 27).quadraticCurveTo(13, 20, 26, 26).quadraticCurveTo(26, 2, 13, -10).quadraticCurveTo(14, -26, 0, -28).fill(cor).stroke(borda)
    .ellipse(0, -13, 7, 8).fill('#1a1828').circle(0, 1, 4).fill('#ffe08a').stroke({ ...borda, width: 2 })
  else g.moveTo(-20, -26).quadraticCurveTo(-18, 0, 0, 3).quadraticCurveTo(18, 0, 20, -26).stroke({ width: 7, color: '#150f1c', cap: 'round' }).moveTo(-20, -26).quadraticCurveTo(-18, 0, 0, 3).quadraticCurveTo(18, 0, 20, -26).stroke({ width: 3, color: '#ffe08a', cap: 'round' })
    .poly([0, -2, 14, 12, 0, 29, -14, 12]).fill(cor).stroke(borda).poly([0, 3, 7, 11, 0, 14, -7, 11]).fill('#ffffff')
  return g
}

/** Riscos de luz que saem de um ponto, uns longos e outros curtos. */
const riscos = (n: number, largura: number) => forma(`riscos-${n}-${largura}`, (c) => {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (i % 3) * 0.13
    const r = i % 2 ? 62 : 100
    c.poly([Math.cos(a - largura) * 12, Math.sin(a - largura) * 12, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + largura) * 12, Math.sin(a + largura) * 12]).fill('#ffffff')
  }
})
/** Vai um pouco além e volta: para o que surge de repente. */
export const saltar = (p: number) => { const m = Math.min(1, p) - 1; return 1 + 2.7 * m ** 3 + 1.7 * m ** 2 }

/** Quantos clarões por segundo cada peso pode completar; o resto da conta fica guardado para os maiores. Três é o limite seguro para os olhos. */
const CLAROES = { comum: 1, grande: 2, maior: 3 } as const
export type Peso = keyof typeof CLAROES
/** Enfeites vivos ao mesmo tempo; depois disso, os novos grãos ficam de fora. */
const LOTACAO = 110

export class Efeitos {
  private claroes: number[] = []
  /** `agora` é o tempo real da cena, em segundos. */
  constructor(private camada: Container, private solo: Container, private animar: Animar, private agora: () => number) {}

  /** Clarões no mesmo instante contam como um só. */
  private podeClarear(peso: Peso) {
    const t = this.agora()
    this.claroes = this.claroes.filter((c) => t - c < 1)
    if (this.claroes.some((c) => t - c < 0.05)) return true
    if (this.claroes.length >= CLAROES[peso]) return false
    this.claroes.push(t)
    return true
  }

  graos(x: number, y: number, elemento: Elemento, n: number, forca = 1) {
    if (menosAnimacao()) return
    n = Math.min(n, LOTACAO - this.camada.children.length)
    for (let i = 0; i < n; i++) {
      const g = grao(elemento)
      const a = Math.random() * Math.PI * 2
      const v = (50 + Math.random() * 120) * forca
      const giro = (Math.random() - 0.5) * 7
      const dura = 0.4 + Math.random() * 0.4
      const k = g.scale.x
      this.camada.addChild(g)
      this.animar(dura, (p) => {
        const t = p * dura
        g.position.set(x + Math.cos(a) * (6 + v * t), y + Math.sin(a) * (6 + v * t * 0.8) + GRAVIDADE[elemento] * t * t * 1.4)
        g.rotation = giro * t
        g.scale.set(k * (1 - p * p))
      }, () => g.destroy(), FORTE)
    }
  }

  clarao(x: number, y: number, cor: string, diametro: number, dura = 0.3, forca = 0.8, peso: Peso = 'grande') {
    // Com menos animação fica só um toque de luz, pequeno e fraco.
    if (menosAnimacao()) { diametro = Math.min(110, diametro); forca *= 0.45 }
    else if (!this.podeClarear(peso)) return
    const s = brilho(cor, diametro, forca)
    s.position.set(x, y)
    this.camada.addChild(s)
    this.animar(dura, (p) => { s.alpha = forca * (1 - p) }, () => s.destroy())
  }

  anel(x: number, y: number, cor: string, raio: number) {
    const g = new Graphics()
    g.position.set(x, y)
    this.camada.addChild(g)
    this.animar(0.34, (p) => g.clear().circle(0, 0, 8 + raio * (1 - (1 - p) ** 2)).stroke({ width: 7 * (1 - p) + 0.5, color: cor, alpha: 1 - p }), () => g.destroy())
  }

  /** Riscos de luz do golpe forte: uma forma só, que abre e some. Também clareia a cena, então entra na conta dos clarões. */
  estouro(x: number, y: number, cor: string, raio: number, dura = 0.26, n = 10, peso: Peso = 'grande') {
    if (menosAnimacao() || !this.podeClarear(peso)) return
    const g = riscos(n, 0.16)
    g.position.set(x, y)
    g.tint = cor
    g.rotation = Math.random() * 6
    this.camada.addChild(g)
    // Nasce quase aberto: é este quadro que a parada do golpe segura.
    this.animar(dura, (p) => {
      g.scale.set((raio / 100) * (0.62 + 0.38 * (1 - (1 - p) ** 3)))
      g.alpha = p < 0.35 ? 0.95 : 0.95 * (1 - (p - 0.35) / 0.65)
    }, () => g.destroy(), FORTE)
  }

  /** Onda no chão, onde caiu o peso. */
  onda(x: number, y: number, cor: string, raio: number, dura = 0.4) {
    if (menosAnimacao()) return
    const g = forma('onda', (c) => c.circle(0, 0, 100).stroke({ width: 13, color: '#ffffff' }))
    g.position.set(x, y)
    g.tint = cor
    this.solo.addChild(g)
    this.animar(dura, (p) => {
      const k = (raio / 100) * (0.25 + 0.75 * (1 - (1 - p) ** 2.4))
      g.scale.set(k, k * 0.3)
      g.alpha = 0.8 * (1 - p)
    }, () => g.destroy(), FORTE)
  }

  /** Pó que o peso levanta do chão, para os dois lados. */
  poeira(x: number, y: number, n: number, alcance: number) {
    if (menosAnimacao()) return
    for (let i = 0; i < n; i++) {
      const g = forma('po', (c) => c.circle(0, 0, 10).fill('#c9b89c'))
      const lado = i % 2 ? 1 : -1
      const longe = alcance * (0.35 + Math.random() * 0.65)
      const alto = 8 + Math.random() * 20
      this.camada.addChild(g)
      this.animar(0.45 + Math.random() * 0.25, (p) => {
        const k = 1 - (1 - p) ** 2
        g.position.set(x + lado * longe * k, y - alto * k)
        g.scale.set(0.5 + k * 0.9, 0.35 + k * 0.6)
        g.alpha = 0.55 * (1 - p)
      }, () => g.destroy(), FORTE)
    }
  }

  /** Marca de garra ou golpe físico. */
  corte(x: number, y: number, sentido: number, forte: boolean) {
    const g = new Graphics()
    g.position.set(x, y)
    g.scale.set(sentido * (forte ? 1.4 : 1), forte ? 1.4 : 1)
    this.camada.addChild(g)
    this.animar(0.26, (p) => {
      const q = Math.min(1, p * 2.4)
      g.clear()
      for (const d of [-13, 0, 13]) g.moveTo(-24, -26 + d).quadraticCurveTo(6, -14 + d, -24 + 46 * q, -26 + 48 * q + d).quadraticCurveTo(0, -4 + d, -24, -26 + d).fill({ color: d ? '#ffd9c8' : '#ffffff', alpha: 1 - p })
    }, () => g.destroy())
  }

  impacto(x: number, y: number, elemento: Elemento, forte: boolean, sentido: number) {
    const cor = COR_ELEMENTO[elemento]
    if (elemento === 'neutro') this.corte(x, y, sentido, forte)
    if (forte) this.clarao(x, y, cor, 220)
    else this.clarao(x, y, cor, 120, 0.22, 0.6, 'comum')
    if (forte || elemento !== 'neutro') this.anel(x, y, cor, forte ? 62 : 38)
    this.graos(x, y, elemento, forte ? 18 : 7, forte ? 1.5 : 1)
  }

  /** O último instante de um chefe: a luz escapa, ele estoura e a onda corre pelo chão. */
  quedaDoChefe(x: number, y: number, altura: number, chao: number, elemento: Elemento, cor: string) {
    this.clarao(x, y, cor, 420, 0.5, 0.9, 'maior')
    this.estouro(x, y, '#fff3c9', altura * 1.05, 0.62, 14, 'maior')
    this.graos(x, y, elemento, 16, 1.7)
    let estourou = false
    this.animar(0.6, (p) => {
      if (estourou || p < 0.6) return
      estourou = true
      this.onda(x, chao, cor, 300, 0.7)
      this.poeira(x, chao, 14, 170)
      this.graos(x, y + altura * 0.2, elemento, 24, 2.1)
    }, undefined, FORTE)
  }

  /** Item raro ou melhor: a peça sobe em luz. No épico, um facho a ergue do chão; no lendário, tudo é maior e sai uma segunda onda. */
  achado(onde: Container, x: number, y: number, chao: number, tipo: TipoItem, cor: string, epico: boolean, lendario = false) {
    const calmo = menosAnimacao()
    const c = new Container({ position: { x, y } })
    const luz = brilho(cor, lendario ? 330 : epico ? 250 : 150, 0)
    const dourado = epico ? brilho(lendario ? '#fff3dc' : '#ffd98a', 120, 0) : null
    const peca = silhueta(tipo, cor)
    const raios = !calmo && epico ? riscos(lendario ? 18 : 12, 0.1) : null
    // O facho escurece antes de clarear: assim aparece também sobre fundo claro.
    const facho = !calmo && epico ? new Graphics().poly([-46, chao - y, -20, -150, 20, -150, 46, chao - y]).fill({ color: '#2a1440', alpha: 0.35 }).poly([-34, chao - y, -13, -150, 13, -150, 34, chao - y]).fill({ color: cor, alpha: 0.42 }).poly([-13, chao - y, -5, -150, 5, -150, 13, chao - y]).fill({ color: '#fff3dc', alpha: 0.5 }) : null
    if (facho) { facho.pivot.y = facho.y = chao - y; c.addChild(facho) }
    c.addChild(luz)
    if (dourado) c.addChild(dourado)
    if (raios) { raios.tint = '#ffe9b0'; c.addChild(raios) }
    c.addChild(peca)
    onde.addChild(c)
    const tamanho = lendario ? 1.6 : epico ? 1.35 : 0.85
    this.animar(epico ? 2 : 1.3, (p) => {
      const parado = menosAnimacao()
      const chega = Math.min(1, p * (epico ? 5 : 6))
      const sai = p > 0.8 ? (1 - p) / 0.2 : 1
      c.alpha = parado ? Math.min(chega, sai) : sai
      luz.alpha = (epico ? 0.85 : 0.6) * chega
      if (dourado) dourado.alpha = 0.7 * chega
      peca.scale.set(parado ? tamanho : Math.max(0.01, tamanho * saltar(chega)))
      peca.y = parado ? 0 : 34 * (1 - chega) ** 2 - Math.sin(p * 7) * 3
      if (raios) { raios.visible = !parado; raios.rotation = p * 1.1; raios.scale.set(1.05 * saltar(chega)); raios.alpha = 0.5 }
      if (facho) { facho.visible = !parado; facho.scale.set(p > 0.55 ? Math.max(0, 1 - (p - 0.55) / 0.35) : 1, Math.min(1, p * 9)) }
    }, () => c.destroy({ children: true }), { real: true, fica: true })
    if (calmo) return
    this.onda(x, chao, cor, epico ? 210 : 90, epico ? 0.7 : 0.45)
    if (lendario) this.onda(x, chao, '#fff3dc', 320, 1)
    if (epico) this.clarao(x, y, cor, lendario ? 520 : 380, 0.5, 0.75, 'maior')
    for (let i = 0; i < (lendario ? 34 : epico ? 22 : 7); i++) {
      const g = forma('faisca', (f) => f.star(0, 0, 4, 7, 2).fill('#ffffff'))
      g.tint = epico && i % 3 === 0 ? '#ffe08a' : cor
      const dx = (Math.random() - 0.5) * (epico ? 110 : 80)
      const atraso = Math.random() * 0.45
      const sobe = 70 + Math.random() * (epico ? 120 : 50)
      g.alpha = 0
      onde.addChild(g)
      this.animar(epico ? 1.7 : 1.1, (p) => {
        const q = Math.max(0, Math.min(1, (p - atraso) / 0.55))
        g.position.set(x + dx * (0.5 + q * 0.5), y + 60 - sobe * q)
        g.scale.set(1 - q * q)
        g.alpha = q > 0 && q < 1 ? 1 : 0
      }, () => g.destroy(), { real: true, fica: true, forte: true })
    }
  }

  /** Círculo mágico no chão, sob quem lança. */
  circulo(x: number, y: number, elemento: Elemento, dura = 0.75) {
    const cor = COR_ELEMENTO[elemento]
    const c = new Container({ position: { x, y }, scale: { x: 1, y: 0.34 } })
    const g = new Graphics().circle(0, 0, 48).stroke({ width: 4, color: cor }).circle(0, 0, 36).stroke({ width: 2, color: cor })
    for (let i = 0; i < 3; i++) g.moveTo(Math.cos(i * 2.094) * 36, Math.sin(i * 2.094) * 36).lineTo(Math.cos((i + 1) * 2.094) * 36, Math.sin((i + 1) * 2.094) * 36)
    g.stroke({ width: 2, color: cor })
    for (let i = 0; i < 6; i++) g.circle(Math.cos(i * 1.047) * 42, Math.sin(i * 1.047) * 42, 4).fill('#ffffff')
    c.addChild(brilho(cor, 150, 0.6), g)
    this.solo.addChild(c)
    this.animar(dura, (p) => {
      const calmo = menosAnimacao()
      if (!calmo) g.rotation = p * 2
      const k = calmo ? 1 : Math.min(1, p * 5)
      c.scale.set(k, k * 0.34)
      c.alpha = p > 0.6 ? (1 - p) / 0.4 : 1
    }, () => c.destroy({ children: true }))
  }

  /** Feitiços de área caem do alto ou varrem o lado inteiro. */
  area(x0: number, x1: number, chao: number, elemento: Elemento) {
    if (menosAnimacao()) return
    const cor = COR_ELEMENTO[elemento]
    const meio = (x0 + x1) / 2
    this.clarao(meio, chao - 60, cor, (x1 - x0) * 1.4, 0.6, 0.28)
    for (let i = 0; i < 26; i++) {
      const x = x0 + Math.random() * (x1 - x0)
      const atraso = Math.random() * 0.45
      const y1 = chao - Math.random() * 40
      const g = elemento === 'agua' || elemento === 'vento' ? new Graphics() : grao(elemento)
      if (elemento === 'agua') g.moveTo(5, -26).lineTo(0, 0).stroke({ width: 3, color: Math.random() < 0.4 ? '#e3f5ff' : cor, cap: 'round' })
      else if (elemento === 'vento') g.moveTo(-34, 0).quadraticCurveTo(0, -14, 34, 0).stroke({ width: 3, color: cor, cap: 'round' })
      g.alpha = 0
      this.camada.addChild(g)
      this.animar(0.95, (p) => {
        const q = Math.max(0, Math.min(1, (p - atraso) / 0.5))
        g.alpha = q > 0 && q < 1 ? Math.min(1, (1 - q) * 3) : 0
        if (elemento === 'vento') g.position.set(x - 90 + 200 * q, y1 - 40 - Math.random() * 1)
        else if (elemento === 'vida') g.position.set(x + Math.sin(q * 6 + i) * 8, y1 - 100 * q)
        else g.position.set(x - 40 * q + 40, y1 - 190 * (1 - q))
      }, () => g.destroy(), FORTE)
    }
  }

  fumaca(x: number, y: number, r: number) {
    if (menosAnimacao()) return
    for (let i = 0; i < 9; i++) {
      const g = new Graphics().circle(0, 0, r * (0.28 + Math.random() * 0.25)).fill({ color: ['#c9d8d4', '#8fa8a6', '#6b8588'][i % 3]!, alpha: 0.8 })
      const a = (i / 9) * Math.PI * 2
      this.camada.addChild(g)
      this.animar(0.6 + Math.random() * 0.2, (p) => {
        g.position.set(x + Math.cos(a) * r * 0.9 * p, y + Math.sin(a) * r * 0.5 * p - 34 * p)
        g.scale.set(0.5 + p)
        g.alpha = 0.8 * (1 - p)
      }, () => g.destroy(), FORTE)
    }
  }

  projetil(de: { x: number; y: number }, para: { x: number; y: number }, elemento: Elemento, dura: number, aoTerminar?: () => void) {
    const cor = COR_ELEMENTO[elemento]
    const c = new Container()
    const nucleo = new Graphics()
    if (elemento === 'vento') nucleo.moveTo(-16, -14).quadraticCurveTo(22, 0, -16, 14).quadraticCurveTo(4, 0, -16, -14).fill(cor)
    else if (elemento === 'fogo') nucleo.moveTo(14, 0).quadraticCurveTo(8, -13, -26, 0).quadraticCurveTo(8, 13, 14, 0).fill('#ff7a2e').circle(4, 0, 6).fill('#ffe9a0')
    else if (elemento === 'agua') nucleo.moveTo(12, 0).quadraticCurveTo(8, -11, -22, 0).quadraticCurveTo(8, 11, 12, 0).fill(cor).circle(4, -3, 3.5).fill('#ffffff')
    else nucleo.circle(0, 0, elemento === 'neutro' ? 6 : 9).fill(elemento === 'sombra' ? '#5a2f96' : cor).circle(-2, -2, 3.5).fill('#ffffff')
    c.addChild(brilho(cor, 80, 0.85), nucleo)
    this.camada.addChild(c)
    let px = de.x, py = de.y, ultimo = 0
    this.animar(dura, (p) => {
      const x = de.x + (para.x - de.x) * p
      const y = de.y + (para.y - de.y) * p - Math.sin(p * Math.PI) * 34
      c.position.set(x, y)
      nucleo.rotation = Math.atan2(y - py, x - px)
      px = x; py = y
      if (p - ultimo > 0.14) { ultimo = p; this.graos(x, y, elemento, 2, 0.35) }
    }, () => { c.destroy({ children: true }); aoTerminar?.() })
  }
}
