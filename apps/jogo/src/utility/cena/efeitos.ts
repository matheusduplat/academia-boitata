import type { Elemento } from '@boitata/combate'
import { Container, Graphics, Sprite, Texture } from 'pixi.js'
import { COR_ELEMENTO } from '@/utility/enumsAndObject/visual'

export type Animar = (dura: number, passo: (p: number) => void, fim?: () => void) => void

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

function grao(elemento: Elemento) {
  const cor = COR_ELEMENTO[elemento]
  const g = new Graphics()
  const k = 0.7 + Math.random() * 0.8
  if (elemento === 'fogo') g.moveTo(0, -8).quadraticCurveTo(6, 0, 0, 5).quadraticCurveTo(-6, 0, 0, -8).fill(Math.random() < 0.4 ? '#ffe08a' : cor)
  else if (elemento === 'agua') g.moveTo(0, -7).quadraticCurveTo(5, 2, 0, 5).quadraticCurveTo(-5, 2, 0, -7).fill(Math.random() < 0.3 ? '#e3f5ff' : cor)
  else if (elemento === 'vento') g.moveTo(-9, 0).quadraticCurveTo(0, -6, 9, 0).stroke({ width: 2.4, color: cor, cap: 'round' })
  else if (elemento === 'vida') g.moveTo(0, -7).quadraticCurveTo(8, -2, 0, 7).quadraticCurveTo(-8, -2, 0, -7).fill(Math.random() < 0.3 ? '#e6ffc7' : cor)
  else if (elemento === 'sombra') g.circle(0, 0, 5).fill(Math.random() < 0.5 ? '#4b2a7a' : cor)
  else g.moveTo(0, -6).lineTo(2, -2).lineTo(6, 0).lineTo(2, 2).lineTo(0, 6).lineTo(-2, 2).lineTo(-6, 0).lineTo(-2, -2).closePath().fill(cor)
  g.scale.set(k)
  return g
}

export class Efeitos {
  constructor(private camada: Container, private solo: Container, private animar: Animar, private calmo: boolean) {}

  graos(x: number, y: number, elemento: Elemento, n: number, forca = 1) {
    if (this.calmo) return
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
        g.position.set(x + Math.cos(a) * v * t, y + Math.sin(a) * v * t * 0.8 + GRAVIDADE[elemento] * t * t * 1.4)
        g.rotation = giro * t
        g.scale.set(k * (1 - p * p))
      }, () => g.destroy())
    }
  }

  clarao(x: number, y: number, cor: string, diametro: number, dura = 0.3, forca = 0.8) {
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
    this.clarao(x, y, cor, forte ? 210 : 130)
    if (forte || elemento !== 'neutro') this.anel(x, y, cor, forte ? 62 : 38)
    this.graos(x, y, elemento, forte ? 18 : 9, forte ? 1.5 : 1)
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
      if (!this.calmo) g.rotation = p * 2
      const k = Math.min(1, p * 5)
      c.scale.set(k, k * 0.34)
      c.alpha = p > 0.6 ? (1 - p) / 0.4 : 1
    }, () => c.destroy({ children: true }))
  }

  /** Feitiços de área caem do alto ou varrem o lado inteiro. */
  area(x0: number, x1: number, chao: number, elemento: Elemento) {
    if (this.calmo) return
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
      }, () => g.destroy())
    }
  }

  fumaca(x: number, y: number, r: number) {
    if (this.calmo) return
    for (let i = 0; i < 9; i++) {
      const g = new Graphics().circle(0, 0, r * (0.28 + Math.random() * 0.25)).fill({ color: ['#c9d8d4', '#8fa8a6', '#6b8588'][i % 3]!, alpha: 0.8 })
      const a = (i / 9) * Math.PI * 2
      this.camada.addChild(g)
      this.animar(0.6 + Math.random() * 0.2, (p) => {
        g.position.set(x + Math.cos(a) * r * 0.9 * p, y + Math.sin(a) * r * 0.5 * p - 34 * p)
        g.scale.set(0.5 + p)
        g.alpha = 0.8 * (1 - p)
      }, () => g.destroy())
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
