import type { Evento, Lutador, ResultadoBatalha } from '@boitata/combate'
import { Application, Container, Graphics, Sprite, Text } from 'pixi.js'
import { COR_ELEMENTO, COR_MATERIA } from '@/utility/enumsAndObject/visual'
import { criarCorredor, desenharAluno, desenharCriatura, desenharInimigo, desenharParede, desenharPiso, desenharTocha, quantosArcos, ritmoDoChao, type Figura } from './desenhos'
import { brilho, brilhoEm, Efeitos, vinheta } from './efeitos'
import { desenharCasario, desenharCeu, desenharHorizonte, desenharPoste } from './ladeira'

interface Ator {
  dados: Lutador
  raiz: Container
  figura: Container
  desenho: Figura
  luz: Sprite | null
  nome: Text
  barra: Graphics
  bolha: Graphics
  /** Lugar na formação. */
  x: number
  y: number
  /** Deslocamento de quem está chegando em cena. */
  entrada: number
  /** Solavanco ao levar um golpe. */
  tranco: number
  /** Conta os avanços, para um novo cancelar o anterior. */
  vez: number
  altura: number
  vida: number
  escudo: number
  fase: number
}
interface Animacao { inicio: number; dura: number; passo: (p: number) => void; fim?: () => void }

/** Intervalo entre a ação e o impacto, para dar tempo de o golpe chegar. */
const VIAGEM = 0.28
/** Caminhada entre uma luta e outra: duração e quanto a parede corre. */
const TRAVESSIA = 2.1
const AVANCO = 240

/** Só exibe: recebe a lista de eventos pronta e a anima. Nenhuma regra do jogo mora aqui. */
export class CenaBatalha {
  private mundo = new Container()
  private camadaAtores = new Container({ sortableChildren: true })
  private camadaEfeitos = new Container()
  private camadaSolo = new Container()
  /** Nomes e números, sempre por cima da cena. */
  private textos = new Container()
  private efeitos: Efeitos
  private origem = { x: 0, y: 0 }
  private tremor = 0
  /** Distância já percorrida no porão. */
  private percurso = 0
  /** Índice da Ruína em cena. */
  private lugar = 0
  private trechos: { parede: Container; luzes: Container; corredores: { x: number; olhar: (lado: number) => void }[] }[] = []
  private piso = new Graphics()
  private longe: Graphics[] = []
  /** Quem caiu e já ficou para trás nesta expedição. */
  private deixados = new Set<string>()
  private poeira: { s: Sprite; x: number; y: number; v: number }[] = []
  private aura = new Graphics()
  private atores = new Map<string, Ator>()
  private animacoes: Animacao[] = []
  private tochas: { quadro: (t: number) => void; halo: Sprite }[] = []
  private fila: { t: number; ev: Evento }[] = []
  private relogio = 0
  private tempoTotal = 0
  private corAura: string | null = null
  private aoTerminar: (() => void) | null = null
  private largura = 960
  private centroAura = 0
  private meiaAura = 0
  /** Avisa a interface quando a vida de um aluno muda, de 0 a 1. */
  aoMudarVida: ((id: string, fracao: number) => void) | null = null
  private readonly altura = 360
  private readonly chao = 214
  private readonly calmo = matchMedia('(prefers-reduced-motion: reduce)').matches

  constructor(private app: Application) {
    this.efeitos = new Efeitos(this.camadaEfeitos, this.camadaSolo, (d, p, f) => this.animar(d, p, f), this.calmo)
    app.stage.addChild(this.mundo, this.textos)
    app.ticker.add(this.tick)
  }

  /** Ajusta a cena ao espaço disponível; telas estreitas usam um palco mais curto. */
  redimensionar(l: number, a: number) {
    this.largura = Math.max(560, (l / a) * this.altura)
    const escala = Math.min(l / this.largura, a / this.altura)
    this.mundo.scale.set(escala)
    this.textos.scale.set(escala)
    this.origem = { x: (l - this.largura * escala) / 2, y: (a - this.altura * escala) / 2 }
    this.mundo.position.set(this.origem.x, this.origem.y)
    this.textos.position.set(this.origem.x, this.origem.y)
    this.montarCenario()
    this.posicionar()
  }

  private montarCenario() {
    this.camadaAtores.removeFromParent()
    this.camadaEfeitos.removeFromParent()
    this.camadaSolo.removeFromParent()
    this.aura.removeFromParent()
    for (const f of this.mundo.removeChildren()) f.destroy({ children: true })
    this.tochas = []
    this.poeira = []
    const { largura: L, altura: A, chao } = this
    const arcos = quantosArcos(L)
    const ladeira = this.lugar === 1
    const desenho = ladeira ? desenharCasario(L, chao) : desenharParede(L, chao)
    this.longe = []
    if (ladeira) {
      const horizonte = desenharHorizonte(L, chao)
      this.longe = [horizonte, new Graphics(horizonte.context)]
      this.mundo.addChild(desenharCeu(L, chao), brilhoEm('#ffe9c0', 380, 0.5, L * 0.78, 44), ...this.longe)
    }
    // Dois trechos iguais lado a lado cobrem a tela em qualquer ponto do percurso.
    this.trechos = [0, 1].map((n) => {
      const parede = new Container()
      const luzes = new Container()
      parede.addChild(n ? new Graphics(desenho.context) : desenho)
      const corredores = Array.from({ length: ladeira ? 0 : arcos }, (_, i) => {
        const x = (L * (i + 0.5)) / arcos
        const { corredor, olhar } = criarCorredor(L, chao, i % 2 === 1)
        corredor.x = x
        const fundo = brilho('#5fd0d8', 190, 0.2)
        fundo.position.set(x, chao - 70)
        parede.addChild(corredor)
        luzes.addChild(fundo)
        return { x, olhar }
      })
      for (let i = 0; i < arcos; i++) {
        const x = (L * i) / arcos
        const { tocha, quadro } = ladeira ? desenharPoste(chao) : desenharTocha()
        tocha.position.set(x, ladeira ? 0 : 122)
        const halo = brilho(ladeira ? '#ffcf7a' : '#ff9a4c', ladeira ? 250 : 330, 0.5)
        halo.position.set(x, ladeira ? chao - 128 : 104)
        const noChao = brilho(ladeira ? '#ffcf7a' : '#ff9a4c', 260, 0.34)
        noChao.position.set(x, chao + 34)
        noChao.height = 90
        this.tochas.push({ quadro, halo })
        parede.addChild(tocha)
        luzes.addChild(halo, noChao)
      }
      return { parede, luzes, corredores }
    })
    this.piso = new Graphics()
    const luzes = new Container()
    for (const t of this.trechos) luzes.addChild(t.luzes)
    this.mundo.addChild(...this.trechos.map((t) => t.parede), this.piso)
    this.mundo.addChild(luzes, this.aura, this.camadaSolo, this.camadaAtores, vinheta(L, A), this.camadaEfeitos)
    if (!this.calmo) for (let i = 0; i < 26; i++) {
      const s = brilho(i % 3 ? '#ffd9a0' : '#a8f0ee', 5 + Math.random() * 7, 0.6)
      this.poeira.push({ s, x: Math.random() * L, y: Math.random() * A, v: 5 + Math.random() * 10 })
      luzes.addChild(s)
    }
    this.rolar(0)
  }

  /** Troca o cenário quando o grupo muda de Ruína. */
  definirLugar(indice: number) {
    if (indice === this.lugar) return
    this.lugar = indice
    this.montarCenario()
    this.posicionar()
  }

  /** Avança o cenário; a parede anda junto e o chão, mais perto, corre mais. */
  private rolar(dx: number) {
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
    desenharPiso(this.piso, L, this.altura, this.chao, this.percurso, this.lugar)
  }

  /** O grupo caminha, o porão passa e os inimigos surgem à frente. */
  private atravessar() {
    const antes = { k: 0 }
    const chegam = [...this.atores.values()].filter((a) => a.dados.lado === 'inimigos')
    const grupo = [...this.atores.values()].filter((a) => a.dados.lado === 'grupo')
    const ritmo = (a: Ator) => ritmoDoChao(a.y, this.altura, this.chao)
    const caidos = grupo.filter((a) => a.vida <= 0)
    for (const a of caidos) {
      if (this.deixados.has(a.dados.id)) a.raiz.visible = a.nome.visible = false
      this.deixados.add(a.dados.id)
    }
    this.animar(TRAVESSIA, (p) => {
      const k = p * p * (3 - 2 * p)
      this.rolar((k - antes.k) * AVANCO)
      antes.k = k
      const forca = Math.min(1, Math.sin(p * Math.PI) * 1.8)
      const fase = k * AVANCO * 1.55 / 21
      grupo.forEach((a, i) => a.vida > 0 && a.desenho.passo?.(fase + i * 0.9, forca))
      for (const a of caidos) a.entrada = -k * AVANCO * ritmo(a) * 1.6
      chegam.forEach((a, i) => {
        a.entrada = (1 - k) * (AVANCO * ritmo(a) + 120)
        a.desenho.passo?.(p * 13 + i, forca * 0.8)
      })
    }, () => {
      for (const a of this.atores.values()) if (a.vida > 0) { a.entrada = 0; a.desenho.passo?.(0, 0) }
      for (const a of caidos) a.raiz.visible = a.nome.visible = false
    })
  }

  /** O grupo parado na escola. */
  descansar(grupo: Lutador[]) {
    this.deixados.clear()
    this.mostrar(grupo)
  }

  private mostrar(lutadores: Lutador[]) {
    this.fila = []
    this.aoTerminar = null
    // Um efeito interrompido não pode continuar mexendo em figuras já removidas.
    this.animacoes = []
    this.corAura = null
    for (const f of this.camadaAtores.removeChildren()) f.destroy({ children: true })
    for (const f of this.camadaEfeitos.removeChildren()) f.destroy({ children: true })
    for (const f of this.camadaSolo.removeChildren()) f.destroy({ children: true })
    for (const f of this.textos.removeChildren()) f.destroy()
    this.tremor = 0
    this.atores.clear()
    lutadores.forEach((dados, i) => {
      const desenho = dados.materia ? desenharAluno(dados.materia, dados.id, dados.nome, !!dados.mestre) : dados.dono ? desenharCriatura(dados.elemento ?? 'neutro') : desenharInimigo(dados.especie!)
      const { raiz: figura, altura } = desenho
      const luz = dados.dono ? brilho(COR_ELEMENTO[dados.elemento ?? 'neutro'], 120, 0.5) : dados.materia ? brilho(COR_MATERIA[dados.materia], 74, 0.6) : dados.especie === 'vela' || dados.especie === 'lampiao' ? brilho('#ff9a4c', 150, 0.6) : dados.especie === 'mula' ? brilho('#ff7a2e', 320, 0.5) : dados.especie === 'bonde' ? brilho('#9fe8ff', 300, 0.35) : dados.especie === 'boitata' ? brilho('#ff7a2e', 420, 0.34) : null
      if (luz) {
        luz.position.set(desenho.ponta.x, desenho.ponta.y)
        figura.addChild(luz)
      }
      desenho.quadro?.(i)
      const raiz = new Container()
      const barra = new Graphics()
      const bolha = new Graphics()
      const nome = new Text({ text: dados.nome, style: { fontFamily: 'Figtree Variable, sans-serif', fontSize: 13, fontWeight: '700', fill: '#eef6f1', stroke: { color: '#0a1218', width: 4, join: 'round' } }, resolution: 2 })
      nome.anchor.set(0.5, 0)
      // Os inimigos comuns ficam juntos demais para ter nome; a prévia do andar já os apresenta.
      nome.visible = dados.lado === 'grupo' ? !dados.dono : altura > 145
      this.textos.addChild(nome)
      raiz.addChild(figura, bolha, barra)
      this.camadaAtores.addChild(raiz)
      const ator: Ator = { dados, raiz, figura, desenho, luz, nome, barra, bolha, x: 0, y: 0, entrada: 0, tranco: 0, vez: 0, altura, vida: dados.vida, escudo: 0, fase: i * 1.7 }
      this.atores.set(dados.id, ator)
      if (dados.vida <= 0) this.derrubar(ator, true)
      this.desenharBarra(ator)
    })
    this.posicionar()
  }

  tocar(r: ResultadoBatalha, aoTerminar: () => void, titulo: string, travessia: boolean) {
    this.mostrar(r.lutadores)
    for (const l of r.lutadores) if (l.vida > 0) this.deixados.delete(l.id)
    const andar = travessia && !this.calmo
    this.relogio = andar ? -TRAVESSIA : -1.1
    this.anunciar(titulo, '#ffe08a', andar ? 1.7 : 1.3)
    if (andar) this.atravessar()
    else if (!this.calmo) this.entrarEmCena()
    this.fila = r.eventos
      .map((ev) => ({ ev, t: ev.tipo === 'acao' || ev.tipo === 'aura' ? ev.t : ev.t + (ev.tipo === 'fim' ? 1.1 : VIAGEM) }))
      .sort((a, b) => a.t - b.t)
    this.aoTerminar = aoTerminar
  }

  /** O grupo entra pela esquerda e os inimigos surgem do escuro. */
  private entrarEmCena() {
    for (const a of this.atores.values()) {
      const grupo = a.dados.lado === 'grupo'
      if (!grupo) a.raiz.alpha = 0
      this.animar(0.95, (p) => {
        const k = 1 - (1 - p) ** 1.7
        if (grupo) {
          a.entrada = -170 * (1 - k)
          a.desenho.passo?.(p * Math.PI * 5, p < 1 ? Math.min(1, (1 - p) * 2.5) : 0)
        }
        else a.raiz.alpha = k
      })
    }
  }

  /** Texto grande no alto do palco. */
  anunciar(texto: string, cor: string, dura = 1.1) {
    const t = new Text({ text: texto, style: { fontFamily: 'Caprasimo, Georgia, serif', fontSize: 44, fill: cor, stroke: { color: '#0a1d22', width: 8, join: 'round' } }, resolution: 2 })
    t.anchor.set(0.5)
    t.scale.set(Math.min(1, (this.largura * 0.9) / t.width))
    const escala = t.scale.x
    t.position.set(this.largura / 2, 58)
    this.textos.addChild(t)
    this.animar(dura, (p) => {
      if (!this.calmo) t.scale.set(escala * (p < 0.15 ? 0.7 + p * 2 : 1))
      t.alpha = p > 0.75 ? (1 - p) * 4 : 1
    }, () => t.destroy())
  }

  /** Mostra o que o andar rendeu, uma linha por achado. */
  mostrarAchados(linhas: { texto: string; cor: string }[]) {
    linhas.forEach(({ texto, cor }, i) => {
      const t = new Text({ text: texto, style: { fontFamily: 'Figtree Variable, sans-serif', fontSize: 24, fontWeight: '800', fill: cor, stroke: { color: '#0a1d22', width: 6 } }, resolution: 2 })
      t.anchor.set(0.5)
      const y = 112 + i * 30
      t.position.set(this.largura / 2, y)
      this.textos.addChild(t)
      this.animar(1.5, (p) => {
        if (!this.calmo) t.y = y + 16 * (1 - Math.min(1, p * 6))
        t.alpha = Math.min(1, p * 8, (1 - p) * 4)
      }, () => t.destroy())
    })
  }

  destruir() {
    this.aoTerminar = null
    this.app.ticker.remove(this.tick)
  }

  /**
   * O primeiro da fila segura a frente, perto do meio; os outros atacam de trás, sem sair do lugar.
   * Guardiões de Runas vão à frente, porque atraem a maior parte dos golpes.
   */
  private posicionar() {
    const L = this.largura
    const criaturas = [...this.atores.values()].filter((a) => a.dados.dono)
    const grupo = [...this.atores.values()].filter((a) => a.dados.lado === 'grupo' && !a.dados.dono)
      .sort((a, b) => Number(b.vida > 0) - Number(a.vida > 0) || Number(b.dados.materia === 'runas') - Number(a.dados.materia === 'runas'))
    const frente = L / 2 - 34
    const atras = frente - Math.min(172, L * 0.17)
    const passo = Math.min(88, (atras - 42) / Math.max(1, grupo.length - 2))
    grupo.forEach((a, i) => {
      a.x = i === 0 ? frente : atras - passo * (i - 1)
      a.y = this.chao + (i === 0 ? 86 : i % 2 ? 76 : 98)
      a.raiz.zIndex = a.y
    })
    // As criaturas ficam entre a frente e a retaguarda.
    criaturas.forEach((a, i) => {
      a.x = (frente + atras) / 2 + (i ? -8 : 6)
      a.y = this.chao + (i ? 70 : 104)
      a.raiz.zIndex = a.y
    })
    const ultimo = grupo[grupo.length - 1]
    this.centroAura = ultimo ? (frente + ultimo.x) / 2 : frente
    this.meiaAura = ultimo ? (frente - ultimo.x) / 2 + 62 : 80
    for (const [a, x] of this.lugaresDosInimigos()) a.x = x
    ;[...this.atores.values()].filter((a) => a.dados.lado === 'inimigos').forEach((a, i, todos) => {
      a.y = this.chao + (todos.length === 1 ? 88 : i % 2 ? 98 : 78)
      a.raiz.zIndex = a.y
    })
  }

  /** Os inimigos vivos se juntam diante do aluno que estiver mais à frente. */
  private lugaresDosInimigos(): Map<Ator, number> {
    const vivos = [...this.atores.values()].filter((a) => a.vida > 0)
    const alunos = vivos.filter((a) => a.dados.lado === 'grupo' && !a.dados.dono)
    const inimigos = vivos.filter((a) => a.dados.lado === 'inimigos')
    const lugares = new Map<Ator, number>()
    if (!inimigos.length) return lugares
    const frente = alunos.length ? alunos.reduce((x, y) => (y.x > x.x ? y : x)) : null
    let x = (frente?.x ?? this.largura / 2) + (frente?.desenho.raio ?? 30) + 10
    let anterior = 0
    for (const a of inimigos) {
      x += anterior * 1.08 + a.desenho.raio * (anterior ? 1.08 : 1)
      lugares.set(a, x)
      anterior = a.desenho.raio
    }
    // Em telas estreitas, aperta a fila para ninguém sair do palco.
    const primeiro = lugares.get(inimigos[0]!)!
    const sobra = x + anterior - (this.largura - 12)
    if (sobra > 0 && x > primeiro) for (const [a, px] of lugares) lugares.set(a, primeiro + (px - primeiro) * Math.max(0.35, 1 - sobra / (x - primeiro)))
    return lugares
  }

  /** Quando alguém cai, os inimigos que sobraram avançam para fechar o espaço. */
  private avancarInimigos() {
    for (const [a, para] of this.lugaresDosInimigos()) {
      const de = a.x
      if (Math.abs(para - de) < 4) continue
      const dura = Math.min(1.1, 0.35 + Math.abs(para - de) / 320)
      const vez = ++a.vez
      const passadas = Math.max(1, Math.round(Math.abs(para - de) / 40)) * Math.PI
      this.animar(dura, (p) => {
        // Um avanço mais novo cancela este.
        if (a.vida <= 0 || a.vez !== vez) return
        a.x = de + (para - de) * p * p * (3 - 2 * p)
        a.desenho.passo?.(p * passadas, Math.min(1, Math.sin(p * Math.PI) * 1.6))
      }, () => { if (a.vez === vez) a.desenho.passo?.(0, 0) })
    }
  }

  private desenharBarra(a: Ator) {
    const chefe = a.altura > 160
    const w = chefe ? 170 : 58
    const y = -a.altura - 14
    const f = Math.max(0, a.vida / a.dados.vidaMaxima)
    if (a.dados.lado === 'grupo') this.aoMudarVida?.(a.dados.id, f)
    a.barra.clear()
    if (a.vida <= 0) return
    a.barra.roundRect(-w / 2 - 2, y - 2, w + 4, 11, 5).fill('#0a1d22')
    if (f > 0) a.barra.roundRect(-w / 2, y, Math.max(4, w * f), 7, 3).fill(a.dados.lado === 'grupo' ? (f < 0.35 ? '#ffd35c' : '#8fe07a') : '#ff6d6d')
    if (a.escudo > 0) a.barra.roundRect(-w / 2, y - 6, w * Math.min(1, (a.escudo / a.dados.vidaMaxima) * 2), 4, 2).fill('#8fd0ff')
    a.bolha.clear()
    if (a.escudo > 0) a.bolha.ellipse(2, -a.altura / 2 + 2, 42, a.altura / 2 + 8).fill({ color: '#8fd0ff', alpha: 0.1 }).stroke({ width: 2, color: '#bfe6ff', alpha: 0.42 }).moveTo(-24, -a.altura * 0.72).quadraticCurveTo(-20, -a.altura * 0.92, -2, -a.altura * 0.97).stroke({ width: 3.5, color: '#ffffff', alpha: 0.4, cap: 'round' })
  }

  private animar(dura: number, passo: (p: number) => void, fim?: () => void) {
    this.animacoes.push({ inicio: this.tempoTotal, dura, passo, fim })
  }

  private flutuar(a: Ator, texto: string, cor: string, tamanho = 20, titulo = false) {
    const t = new Text({ text: texto, style: { fontFamily: 'Figtree Variable, sans-serif', fontSize: tamanho, fontWeight: '800', fill: cor, stroke: { color: '#0a1d22', width: 5 } }, resolution: 2 })
    t.anchor.set(0.5)
    // O nome do feitiço sobe acima da barra de vida, para não cobrir o rosto.
    const x = Math.max(t.width / 2 + 6, Math.min(this.largura - t.width / 2 - 6, a.x + a.figura.x + (titulo ? 0 : (Math.random() - 0.5) * 34)))
    const y = Math.max(titulo ? 62 : 40, a.y - a.altura - (titulo ? 30 : -a.altura * 0.25))
    t.position.set(x, y)
    this.textos.addChild(t)
    this.animar(0.95, (p) => {
      t.y = y - (titulo ? 16 : 46) * (1 - (1 - p) ** 2)
      t.alpha = p > 0.65 ? (1 - p) / 0.35 : 1
    }, () => t.destroy())
  }

  private centro(a: Ator) {
    return { x: a.x + a.figura.x + (a.altura > 160 ? -24 : 0), y: a.y + a.figura.y - a.altura * 0.5 }
  }

  private saida(a: Ator) {
    return { x: a.x + a.figura.x + a.desenho.ponta.x, y: a.y + a.figura.y + a.desenho.ponta.y }
  }

  private tremer(forca: number) {
    if (!this.calmo) this.tremor = Math.max(this.tremor, forca)
  }

  private derrubar(a: Ator, jaCaido = false) {
    const s = a.dados.lado === 'grupo' ? -1 : 1
    const some = a.dados.lado === 'inimigos' || !!a.dados.dono
    const passo = (p: number) => {
      if (!some) {
        a.figura.rotation = s * p * 1.45
        a.figura.alpha = 1 - p * 0.45
      } else {
        a.figura.alpha = 1 - p
        a.figura.scale.set(1 - p * 0.3)
      }
    }
    a.vida = 0
    a.escudo = 0
    this.desenharBarra(a)
    if (a.luz) a.luz.visible = false
    if (!jaCaido && some) this.efeitos.fumaca(a.x, a.y - a.altura * 0.4, Math.min(80, a.altura * 0.6))
    if (jaCaido) passo(1)
    else this.animar(0.5, passo, () => { if (some && a.vida <= 0) a.raiz.visible = a.nome.visible = false })
  }

  /** Ataque comum, sem sair do lugar: golpe em quem está colado, disparo em quem está longe. */
  private golpear(a: Ator, alvo: Ator) {
    const s = a.dados.lado === 'grupo' ? 1 : -1
    const { braco, raio } = a.desenho
    const perto = Math.abs(alvo.x - a.x) < raio + alvo.desenho.raio + 46
    if (!perto) this.efeitos.projetil(this.saida(a), this.centro(alvo), a.dados.elemento ?? (a.dados.especie === 'vela' || a.dados.especie === 'lampiao' ? 'fogo' : 'neutro'), VIAGEM)
    const impulso = perto ? (a.altura > 170 ? 26 : 16) : 5
    // Recua um pouco, golpeia no instante do impacto e se recompõe.
    this.animar(0.62, (p) => {
      if (a.vida <= 0) return
      const arma = p < 0.3 ? p / 0.3 : p < 0.46 ? 1 - ((p - 0.3) / 0.16) * 2 : -(1 - (p - 0.46) / 0.54)
      a.figura.x = -s * arma * impulso * (arma > 0 ? 0.45 : 1)
      a.figura.rotation = -s * arma * (perto ? 0.09 : 0.04)
      if (braco) braco.rotation = -s * arma * (perto ? 0.95 : 0.5) * (a.altura > 170 ? 0.45 : 1)
    }, () => {
      if (a.vida <= 0) return
      a.figura.x = 0
      a.figura.rotation = 0
      if (braco) braco.rotation = 0
    })
  }

  private executar(ev: Evento) {
    const ator = (id: string) => this.atores.get(id)!
    switch (ev.tipo) {
      case 'aura':
        this.corAura = ev.materia ? COR_MATERIA[ev.materia] : null
        break
      case 'acao': {
        const a = ator(ev.autor)
        const s = a.dados.lado === 'grupo' ? 1 : -1
        const braco = a.desenho.braco
        if (ev.feitico) {
          this.flutuar(a, ev.nome, COR_ELEMENTO[ev.elemento], 16, true)
          this.efeitos.circulo(a.x, a.y, ev.elemento)
          const alvos = ev.alvos.map(ator)
          const outros = alvos.filter((x) => x !== a)
          if (ev.alvos.length > 1) {
            const xs = alvos.map((x) => x.x)
            this.efeitos.area(Math.min(...xs) - 50, Math.max(...xs) + 50, this.chao + 90, ev.elemento)
            if (a.altura > 160) this.tremer(5)
          }
          // Em área, um só raio parte de quem lança; o resto cai do alto.
          if (outros[0]) for (const x of ev.alvos.length > 1 ? outros.slice(0, 1) : outros) this.efeitos.projetil(this.saida(a), this.centro(x), ev.elemento, VIAGEM)
          this.animar(0.55, (p) => {
            const k = Math.sin(p * Math.PI)
            a.figura.y = -k * 12
            if (braco) braco.rotation = (s > 0 ? -0.75 : 0.35) * k
          })
        } else this.golpear(a, ator(ev.alvos[0]!))
        break
      }
      case 'dano': {
        const a = ator(ev.alvo)
        a.vida = ev.vida
        a.escudo = ev.escudo
        this.desenharBarra(a)
        if (ev.imune) {
          this.flutuar(a, 'Imune', '#c9d8d4', 17)
          break
        }
        this.flutuar(a, ev.critico ? `${ev.valor}!` : `${ev.valor}`, a.dados.lado === 'grupo' ? '#ff9d9d' : ev.critico ? '#ffe08a' : '#ffffff', ev.critico ? 30 : 21)
        const c = this.centro(a)
        this.efeitos.impacto(c.x, c.y, ev.elemento, ev.critico, a.dados.lado === 'grupo' ? -1 : 1)
        if (ev.critico) this.tremer(6)
        this.animar(0.22, (p) => {
          a.tranco = (this.calmo ? 0 : (a.dados.lado === 'grupo' ? -1 : 1) * Math.sin(p * Math.PI) * 9 + Math.sin(p * Math.PI * 5) * 3 * (1 - p))
          a.figura.tint = p < 0.6 ? 0xff9a8a : 0xffffff
        }, () => { a.tranco = 0; a.figura.tint = 0xffffff })
        break
      }
      case 'cura': {
        const a = ator(ev.alvo)
        a.vida = ev.vida
        this.desenharBarra(a)
        this.flutuar(a, `+${ev.valor}`, '#a9f57e')
        this.efeitos.clarao(a.x, a.y - a.altura / 2, COR_ELEMENTO.vida, 140, 0.5, 0.45)
        this.efeitos.graos(a.x, a.y - a.altura * 0.4, 'vida', 8, 0.5)
        break
      }
      case 'escudo': {
        const a = ator(ev.alvo)
        a.escudo = ev.escudo
        this.desenharBarra(a)
        this.efeitos.anel(a.x, a.y - a.altura / 2, '#bfe6ff', 46)
        break
      }
      case 'descontrole': {
        const a = ator(ev.autor)
        this.flutuar(a, 'Descontrole!', COR_ELEMENTO.sombra, 19)
        this.efeitos.impacto(a.x, a.y - a.altura / 2, 'sombra', true, 1)
        this.tremer(4)
        break
      }
      case 'esquiva': {
        const a = ator(ev.alvo)
        this.flutuar(a, 'Miragem!', COR_MATERIA.ilusao, 17)
        const c = this.centro(a)
        this.efeitos.anel(c.x, c.y, COR_MATERIA.ilusao, 44)
        this.animar(0.4, (p) => { a.figura.alpha = 1 - Math.sin(p * Math.PI) * 0.65 }, () => { if (a.vida > 0) a.figura.alpha = 1 })
        break
      }
      case 'invocar': {
        const a = ator(ev.alvo)
        a.vida = ev.vida
        a.raiz.visible = true
        a.figura.alpha = 1
        if (a.luz) a.luz.visible = true
        this.desenharBarra(a)
        this.efeitos.circulo(a.x, a.y, a.dados.elemento ?? 'neutro')
        this.efeitos.fumaca(a.x, a.y - 26, 34)
        this.animar(0.35, (p) => a.figura.scale.set(0.3 + 0.7 * p))
        break
      }
      case 'queda':
        this.derrubar(ator(ev.alvo))
        this.avancarInimigos()
        break
      case 'fim': {
        this.anunciar(ev.vitoria ? 'Vitória!' : 'O grupo caiu', ev.vitoria ? '#ffe08a' : '#ff9d9d', 1.2)
        if (ev.vitoria && !this.calmo) for (const a of this.atores.values()) {
          if (a.dados.lado !== 'grupo' || a.vida <= 0) continue
          this.animar(0.9, (p) => {
            a.figura.y = -Math.abs(Math.sin(p * Math.PI * 2)) * 16
            if (a.desenho.braco) a.desenho.braco.rotation = -Math.sin(p * Math.PI) * 0.7
          })
        }
        const fim = this.aoTerminar
        this.aoTerminar = null
        fim?.()
      }
    }
  }

  private tick = () => {
    // Teto de 0,1 s: ao voltar para a aba, a luta continua de onde parou.
    const dt = Math.min(0.1, this.app.ticker.deltaMS / 1000)
    this.tempoTotal += dt
    this.relogio += dt
    while (this.fila.length && this.fila[0]!.t <= this.relogio) this.executar(this.fila.shift()!.ev)

    const ativas = this.animacoes
    this.animacoes = []
    for (const an of ativas) {
      const p = Math.min(1, (this.tempoTotal - an.inicio) / an.dura)
      an.passo(p)
      if (p >= 1) an.fim?.()
      else this.animacoes.push(an)
    }

    const t = this.tempoTotal
    if (!this.calmo) {
      this.tochas.forEach(({ quadro, halo }, i) => {
        quadro(t + i * 3)
        halo.alpha = 0.46 + Math.sin(t * 7 + i * 2) * 0.05 + Math.sin(t * 13 + i) * 0.03
      })
      for (const a of this.atores.values()) {
        if (a.vida <= 0) continue
        a.desenho.quadro?.(t + a.fase)
        a.figura.scale.y = 1 + Math.sin(t * 2.6 + a.fase) * 0.014
        if (a.luz) a.luz.alpha = (a.altura > 160 ? 0.3 : 0.55) + Math.sin(t * 4 + a.fase) * 0.08
      }
      for (const m of this.poeira) {
        const y = this.altura - ((m.v * t + m.y) % this.altura)
        m.s.position.set((((m.x - this.percurso * 1.2) % this.largura) + this.largura) % this.largura + Math.sin(t * 0.6 + m.y) * 16, y)
      }
    }
    this.tremor = this.tremor < 0.3 ? 0 : this.tremor * Math.exp(-dt * 9)
    this.mundo.position.set(this.origem.x + (Math.random() - 0.5) * this.tremor, this.origem.y + (Math.random() - 0.5) * this.tremor)

    // Barra, escudo e nome acompanham quem anda.
    for (const a of this.atores.values()) {
      a.barra.position.copyFrom(a.figura.position)
      a.bolha.position.copyFrom(a.figura.position)
      a.raiz.position.set(a.x + a.entrada + a.tranco, a.y)
      a.nome.position.set(a.raiz.x + a.figura.x, a.y + a.figura.y + 9)
    }
    this.desenharAura(t)
  }

  private desenharAura(t: number) {
    this.aura.clear()
    if (this.corAura) {
      const pulso = this.calmo ? 0 : Math.sin(t * 2) * 0.05
      const [x, y, w] = [this.centroAura, this.chao + 88, this.meiaAura]
      this.aura.ellipse(x, y, w, 48).fill({ color: this.corAura, alpha: 0.13 + pulso }).stroke({ width: 3, color: this.corAura, alpha: 0.65 + pulso })
    }
  }
}
