import type { Evento, Lutador, ResultadoBatalha } from '@boitata/combate'
import { Application, Container, Graphics, Text } from 'pixi.js'
import { COR_ELEMENTO, COR_MATERIA } from '@/utility/enumsAndObject/visual'
import { criarAtor, desenharBarra, type Ator } from './ator'
import { Cenario } from './Cenario'
import { ritmoDoChao } from './cenarios/piso'
import { Efeitos } from './efeitos'
import type { Efeito } from '@/utility/som'
import { lugaresDosInimigos, posicionar } from './formacao'

interface Animacao { inicio: number; dura: number; passo: (p: number) => void; fim?: () => void }

/** Intervalo entre a ação e o impacto, para dar tempo de o golpe chegar. */
const VIAGEM = 0.28
/** Caminhada entre uma luta e outra: duração e quanto a parede corre. */
const TRAVESSIA = 2.1
const AVANCO = 240

/** Texto que sobe na cena: de onde sai, quanto sobe e o espaço que ocupa. */
interface Flutuante { x: number; y: number; sobe: number; largura: number; altura: number; inicio: number }
const DURA_TEXTO = 0.95
/** Depois desta parte da vida o texto já está quase apagado, e outro pode passar por cima. */
const APAGADO = 0.9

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
  private cenario: Cenario
  /** Quem caiu e já ficou para trás nesta expedição. */
  private deixados = new Set<string>()
  private aura = new Graphics()
  private atores = new Map<string, Ator>()
  private animacoes: Animacao[] = []
  private flutuantes: Flutuante[] = []
  private fila: { t: number; ev: Evento }[] = []
  private relogio = 0
  private tempoTotal = 0
  private corAura: string | null = null
  private aoTerminar: (() => void) | null = null
  private largura = 960
  /** Até onde o quadro do andar cobre a cena; em telas largas ele fica de lado e não atrapalha. */
  private topo = 0
  /** Meio e meia largura do círculo da aura. */
  private roda = { centro: 0, meia: 0 }
  /** Avisa a interface quando a vida de um aluno muda, de 0 a 1. */
  aoMudarVida: ((id: string, fracao: number) => void) | null = null
  /** Pede um som; a cena não sabe como ele é feito. */
  aoSoar: ((efeito: Efeito) => void) | null = null
  private readonly altura = 360
  private readonly chao = 214
  private readonly calmo = matchMedia('(prefers-reduced-motion: reduce)').matches

  constructor(private app: Application) {
    this.efeitos = new Efeitos(this.camadaEfeitos, this.camadaSolo, (d, p, f) => this.animar(d, p, f), this.calmo)
    this.cenario = new Cenario(this.altura, this.chao, this.calmo)
    this.mundo.addChild(this.cenario.fundo, this.aura, this.camadaSolo, this.camadaAtores, this.cenario.frente, this.camadaEfeitos)
    app.stage.addChild(this.mundo, this.textos)
    app.ticker.add(this.tick)
  }

  /** Ajusta a cena ao espaço disponível; telas estreitas usam um palco mais curto. */
  redimensionar(l: number, a: number) {
    this.largura = Math.max(560, (l / a) * this.altura)
    const escala = Math.min(l / this.largura, a / this.altura)
    this.topo = l < 640 ? 64 / escala : 0
    this.mundo.scale.set(escala)
    this.textos.scale.set(escala)
    this.origem = { x: (l - this.largura * escala) / 2, y: (a - this.altura * escala) / 2 }
    this.mundo.position.set(this.origem.x, this.origem.y)
    this.textos.position.set(this.origem.x, this.origem.y)
    this.cenario.redimensionar(this.largura)
    this.roda = posicionar([...this.atores.values()], this.largura, this.chao)
  }

  /** Troca o cenário quando o grupo muda de Ruína. */
  definirLugar(ruina: number) {
    this.cenario.mudarPara(ruina)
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
      this.cenario.rolar((k - antes.k) * AVANCO)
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
    this.flutuantes = []
    this.corAura = null
    for (const f of this.camadaAtores.removeChildren()) f.destroy({ children: true })
    for (const f of this.camadaEfeitos.removeChildren()) f.destroy({ children: true })
    for (const f of this.camadaSolo.removeChildren()) f.destroy({ children: true })
    for (const f of this.textos.removeChildren()) f.destroy()
    this.tremor = 0
    this.atores.clear()
    lutadores.forEach((dados, i) => {
      const ator = criarAtor(dados, i)
      this.textos.addChild(ator.nome)
      this.camadaAtores.addChild(ator.raiz)
      this.atores.set(dados.id, ator)
      if (dados.vida <= 0) this.derrubar(ator, true)
      this.atualizarBarra(ator)
    })
    this.roda = posicionar([...this.atores.values()], this.largura, this.chao)
  }

  tocar(r: ResultadoBatalha, aoTerminar: () => void, titulo: string, travessia: boolean) {
    this.mostrar(r.lutadores)
    for (const l of r.lutadores) if (l.vida > 0) this.deixados.delete(l.id)
    const andar = travessia && !this.calmo
    // O primeiro golpe sai assim que os dois lados se encontram, sem esperar parado a primeira ação carregar.
    const primeira = r.eventos.find((e) => e.tipo === 'acao')?.t ?? 0
    this.relogio = primeira - (andar ? TRAVESSIA : 1.1)
    this.anunciar(titulo, '#ffe08a', andar ? 1.7 : 1.3)
    if (andar) this.atravessar()
    else if (!this.calmo) this.entrarEmCena()
    this.fila = r.eventos
      .map((ev) => ({ ev, t: ev.tipo === 'acao' || ev.tipo === 'aura' ? ev.t : ev.t + (ev.tipo === 'fim' ? 1.1 : VIAGEM) }))
      .sort((a, b) => a.t - b.t)
    this.aoTerminar = aoTerminar
  }

  /** Em que ponto da luta a cena está, em segundos; negativo enquanto o grupo chega. */
  get ponto() { return this.relogio }

  /** Pula para outro ponto da luta, sem mostrar golpe por golpe o que passou. */
  adiantar(ponto: number) {
    if (ponto <= this.relogio) return
    this.relogio = ponto
    // Quem ainda caminhava já chegou, e os textos antigos somem.
    const pendentes = this.animacoes
    this.animacoes = []
    this.flutuantes = []
    for (const an of pendentes) { an.passo(1); an.fim?.() }
    while (this.fila.length && this.fila[0]!.t <= ponto && this.fila[0]!.ev.tipo !== 'fim') {
      const { ev } = this.fila.shift()!
      if (ev.tipo === 'aura') this.corAura = ev.materia ? COR_MATERIA[ev.materia] : null
      if (!('alvo' in ev)) continue
      const a = this.atores.get(ev.alvo)!
      if (ev.tipo === 'queda') {
        this.derrubar(a, true)
        if (a.dados.lado === 'inimigos' || a.dados.dono) a.raiz.visible = a.nome.visible = false
        continue
      }
      if (ev.tipo === 'invocar') {
        a.raiz.visible = true
        a.figura.alpha = 1
        a.figura.scale.set(1)
        if (a.luz) a.luz.visible = true
      }
      if ('vida' in ev) a.vida = ev.vida
      if ('escudo' in ev) a.escudo = ev.escudo
      this.atualizarBarra(a)
    }
    for (const [a, x] of lugaresDosInimigos([...this.atores.values()], this.largura)) a.x = x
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
    t.position.set(this.largura / 2, Math.max(58, this.topo + 40))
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
      const y = Math.max(112, this.topo + 84) + i * 30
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

  /** Quando alguém cai, os inimigos que sobraram avançam para fechar o espaço. */
  private avancarInimigos() {
    for (const [a, para] of lugaresDosInimigos([...this.atores.values()], this.largura)) {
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

  private atualizarBarra(a: Ator) {
    desenharBarra(a)
    if (a.dados.lado === 'grupo') this.aoMudarVida?.(a.dados.id, Math.max(0, a.vida / a.dados.vidaMaxima))
  }

  private animar(dura: number, passo: (p: number) => void, fim?: () => void) {
    this.animacoes.push({ inicio: this.tempoTotal, dura, passo, fim })
  }

  /** O lugar livre mais perto do pedido, para um texto não encostar em outro e virar um número diferente. */
  private acharVaga(f: Flutuante): Flutuante {
    this.flutuantes = this.flutuantes.filter((o) => this.tempoTotal - o.inicio < DURA_TEXTO * APAGADO)
    const altura = (o: Flutuante, t: number) => o.y - o.sobe * (1 - (1 - (t - o.inicio) / DURA_TEXTO) ** 2)
    const batidas = (x: number, y: number) => this.flutuantes.filter((o) => {
      if (Math.abs(o.x - x) >= (o.largura + f.largura) / 2) return false
      const resta = o.inicio + DURA_TEXTO * APAGADO - f.inicio
      return [0, 0.2, 0.4, 0.6, 0.8, 1].some((k) => Math.abs(altura(o, f.inicio + resta * k) - altura({ ...f, y }, f.inicio + resta * k)) < (o.altura + f.altura) / 2)
    }).length
    const meia = f.largura / 2 + 6
    // Sem passar do alto do palco nem do quadro do andar, mesmo depois de subir.
    const teto = this.topo + f.altura / 2 + 4 + f.sobe
    const cabe = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
    const ideal = { x: cabe(f.x, meia, this.largura - meia), y: cabe(f.y, teto, this.altura - 20) }
    let melhor = f
    let menor = Infinity
    for (const dx of [0, -24, 24, -48, 48, -72, 72]) for (let i = -10; i <= 10; i++) {
      const x = cabe(ideal.x + dx, meia, this.largura - meia)
      const y = cabe(ideal.y + (i * f.altura) / 2, teto, this.altura - 20)
      const custo = Math.abs(y - ideal.y) + Math.abs(x - ideal.x) * 1.2
      if (custo >= menor) continue
      const total = custo + batidas(x, y) * 1000
      if (total < menor) { menor = total; melhor = { ...f, x, y } }
    }
    this.flutuantes.push(melhor)
    return melhor
  }

  private flutuar(a: Ator, texto: string, cor: string, tamanho = 20, titulo = false) {
    const t = new Text({ text: texto, style: { fontFamily: 'Figtree Variable, sans-serif', fontSize: tamanho, fontWeight: '800', fill: cor, stroke: { color: '#0a1d22', width: 5 } }, resolution: 2 })
    t.anchor.set(0.5)
    // O nome do feitiço sobe acima da barra de vida, para não cobrir o rosto.
    const sobe = titulo ? 16 : 46
    const { x, y } = this.acharVaga({
      x: a.x + a.figura.x + (titulo ? 0 : (Math.random() - 0.5) * 34),
      y: a.y - a.altura - (titulo ? 30 : -a.altura * 0.25),
      sobe, largura: t.width + 4, altura: tamanho * 0.75 + 7, inicio: this.tempoTotal,
    })
    t.position.set(x, y)
    this.textos.addChild(t)
    this.animar(DURA_TEXTO, (p) => {
      t.y = y - sobe * (1 - (1 - p) ** 2)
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
    this.atualizarBarra(a)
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
    if (!perto) this.efeitos.projetil(this.saida(a), this.centro(alvo), a.dados.elemento ?? (a.dados.especie === 'vela' || a.dados.especie === 'lampiao' || a.dados.especie === 'polvora' ? 'fogo' : 'neutro'), VIAGEM)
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
          this.aoSoar?.(`magia-${ev.elemento}`)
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
        this.atualizarBarra(a)
        if (ev.resistiu) this.flutuar(a, `${ev.valor} resistiu`, '#c9d8d4', 16)
        // Amarelo vivo, que aparece até sobre os monstros de fogo; o crítico, aqui, se vê no tamanho e no tremor.
        else if (ev.fraqueza) this.flutuar(a, `${ev.valor} fraco!`, '#fff04d', ev.critico ? 28 : 18)
        else this.flutuar(a, ev.critico ? `${ev.valor}!` : `${ev.valor}`, a.dados.lado === 'grupo' ? '#ff9d9d' : ev.critico ? '#ffe08a' : '#ffffff', ev.critico ? 30 : 21)
        const c = this.centro(a)
        this.efeitos.impacto(c.x, c.y, ev.elemento, ev.critico, a.dados.lado === 'grupo' ? -1 : 1)
        if (ev.critico) this.tremer(6)
        this.aoSoar?.(ev.critico ? 'critico' : 'golpe')
        this.animar(0.22, (p) => {
          a.tranco = (this.calmo ? 0 : (a.dados.lado === 'grupo' ? -1 : 1) * Math.sin(p * Math.PI) * 9 + Math.sin(p * Math.PI * 5) * 3 * (1 - p))
          a.figura.tint = p < 0.6 ? 0xff9a8a : 0xffffff
        }, () => { a.tranco = 0; a.figura.tint = 0xffffff })
        break
      }
      case 'cura': {
        const a = ator(ev.alvo)
        this.aoSoar?.('cura')
        a.vida = ev.vida
        this.atualizarBarra(a)
        this.flutuar(a, `+${ev.valor}`, '#a9f57e')
        this.efeitos.clarao(a.x, a.y - a.altura / 2, COR_ELEMENTO.vida, 140, 0.5, 0.45)
        this.efeitos.graos(a.x, a.y - a.altura * 0.4, 'vida', 8, 0.5)
        break
      }
      case 'escudo': {
        const a = ator(ev.alvo)
        this.aoSoar?.('escudo')
        a.escudo = ev.escudo
        this.atualizarBarra(a)
        this.efeitos.anel(a.x, a.y - a.altura / 2, '#bfe6ff', 46)
        break
      }
      case 'descontrole': {
        const a = ator(ev.autor)
        this.aoSoar?.('falha')
        this.flutuar(a, 'Descontrole!', COR_ELEMENTO.sombra, 19)
        this.efeitos.impacto(a.x, a.y - a.altura / 2, 'sombra', true, 1)
        this.tremer(4)
        break
      }
      case 'esquiva': {
        const a = ator(ev.alvo)
        this.aoSoar?.('esquiva')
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
        this.atualizarBarra(a)
        this.efeitos.circulo(a.x, a.y, a.dados.elemento ?? 'neutro')
        this.efeitos.fumaca(a.x, a.y - 26, 34)
        this.animar(0.35, (p) => a.figura.scale.set(0.3 + 0.7 * p))
        break
      }
      case 'queda':
        this.aoSoar?.('queda')
        this.derrubar(ator(ev.alvo))
        this.avancarInimigos()
        break
      case 'fim': {
        this.aoSoar?.(ev.vitoria ? 'vitoria' : 'derrota')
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
    // Fora da vista, quem conta as lutas é o segundo plano; as duas juntas pagariam em dobro.
    if (document.visibilityState === 'hidden') return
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
      this.cenario.quadro(t)
      for (const a of this.atores.values()) {
        if (a.vida <= 0) continue
        a.desenho.quadro?.(t + a.fase)
        a.figura.scale.y = 1 + Math.sin(t * 2.6 + a.fase) * 0.014
        if (a.luz) a.luz.alpha = (a.altura > 160 ? 0.3 : 0.55) + Math.sin(t * 4 + a.fase) * 0.08
      }
    }
    this.tremor = this.tremor < 0.3 ? 0 : this.tremor * Math.exp(-dt * 9)
    this.mundo.position.set(this.origem.x + (Math.random() - 0.5) * this.tremor, this.origem.y + (Math.random() - 0.5) * this.tremor)

    // Barra, escudo e nome acompanham quem anda.
    for (const a of this.atores.values()) {
      a.barra.position.copyFrom(a.figura.position)
      // A barra de quem é alto desce o bastante para não ficar atrás do quadro do andar.
      if (this.topo) a.barra.y = Math.max(a.barra.y, this.topo + 26 + a.altura - a.y)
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
      const [x, y, w] = [this.roda.centro, this.chao + 88, this.roda.meia]
      this.aura.ellipse(x, y, w, 48).fill({ color: this.corAura, alpha: 0.13 + pulso }).stroke({ width: 3, color: this.corAura, alpha: 0.65 + pulso })
    }
  }
}
