import type { Elemento, Evento, Lutador, ResultadoBatalha, TipoItem } from '@boitata/combate'
import { Application, Container, Graphics, Text } from 'pixi.js'
import { menosAnimacao } from '@/utility/animacao'
import { COR_ELEMENTO, COR_MATERIA, COR_RARIDADE } from '@/utility/enumsAndObject/visual'
import { barraNoChao, corDoChefe, criarAtor, desenharBarra, ehChefe, type Ator } from './ator'
import { Cenario } from './Cenario'
import { ritmoDoChao } from './cenarios/piso'
import { Efeitos, saltar, type Marcas } from './efeitos'
import type { Efeito } from '@/utility/som'
import { lugaresDosInimigos, posicionar } from './formacao'

interface Animacao extends Marcas { inicio: number; dura: number; passo: (p: number) => void; fim?: () => void }

/** Intervalo entre a ação e o impacto, para dar tempo de o golpe chegar. */
const VIAGEM = 0.28
/** Caminhada entre uma luta e outra: duração e quanto a parede corre. */
const TRAVESSIA = 2.1
const AVANCO = 240

/**
 * Peso de cada momento forte. `abalo`, de 0 a 1, é o tremor; `parada`, em segundos, segura as figuras no instante do golpe.
 * O golpe comum não está aqui: numa luta que se repete por horas, se tudo pesa, nada pesa.
 */
const PESO = {
  quedaComum: { abalo: 0.4, parada: 0.05 },
  critico: { abalo: 0.55, parada: 0.06 },
  chefe: { abalo: 0.6, parada: 0.06 },
  criticoDoChefe: { abalo: 0.8, parada: 0.1 },
  quedaDoChefe: { abalo: 1, parada: 0.14 },
} as const
/** Descanso entre duas paradas; só a queda do chefe passa na frente. */
const ENTRE_PARADAS = 0.9
/** Depois da parada, as figuras correm um pouco mais até alcançar o relógio da luta. */
const RECUPERA = 0.7
/** O tremor inteiro some em menos de meio segundo. */
const ACALMA = 2.2

/** Apresentação do chefe: cabe na caminhada, então o primeiro golpe não espera por ela. */
const APRESENTA = { inteira: 2, curta: 1.1 }
/** Quando a silhueta do chefe se ilumina, em parte da caminhada. */
const REVELA = 0.62

/** Item que merece festa própria. */
export interface Destaque { tipo: TipoItem; raridade: 'raro' | 'epico' | 'lendario' }

/** Texto que sobe na cena: de onde sai, quanto sobe e o espaço que ocupa. */
interface Flutuante { x: number; y: number; sobe: number; largura: number; altura: number; inicio: number }
const DURA_TEXTO = 0.95
/** Depois desta parte da vida o texto já está quase apagado, e outro pode passar por cima. */
const APAGADO = 0.9

/** Chefe ainda no escuro, antes de se revelar. */
const SILHUETA = 0x26323c
/** Da cor dada até o branco, que é a figura sem tinta. */
const mistura = (cor: number, k: number) => [16, 8, 0].reduce((soma, b) => { const c = (cor >> b) & 255; return soma | (Math.round(c + (255 - c) * k) << b) }, 0)
/** O que se espalha quando o chefe cai. */
const elementoDoChefe = (d: Lutador): Elemento => (d.especie === 'boitata' || d.especie === 'mula' ? 'fogo' : d.especie === 'ipupiara' ? 'agua' : 'neutro')

/** Só exibe: recebe a lista de eventos pronta e a anima. Nenhuma regra do jogo mora aqui. */
export class CenaBatalha {
  private mundo = new Container()
  private camadaAtores = new Container({ sortableChildren: true })
  private camadaEfeitos = new Container()
  private camadaSolo = new Container()
  /** Nomes e números, sempre por cima da cena. */
  private textos = new Container()
  /** O que a luta rendeu continua à vista quando a próxima começa. */
  private camadaAchado = new Container()
  private textosAchado = new Container()
  private efeitos: Efeitos
  private origem = { x: 0, y: 0 }
  private escala = 1
  /** De 0 a 1; o deslocamento usa o quadrado, para o fraco quase não aparecer. */
  private tremor = 0
  /** Quanto falta da parada, quanto as figuras ficaram para trás e quando pode haver outra. */
  private parado = 0
  private divida = 0
  private proximaParada = 0
  /** Ao pular para outro ponto da luta, nada de efeito novo. */
  private pulando = false
  private calmo = menosAnimacao()
  /** Última ação de cada um, para separar o golpe do chefe da queimadura que ele deixou. */
  private acoes = new Map<string, number>()
  private cenario: Cenario
  /** Quem caiu e já ficou para trás nesta expedição. */
  private deixados = new Set<string>()
  private aura = new Graphics()
  private atores = new Map<string, Ator>()
  private animacoes: Animacao[] = []
  private flutuantes: Flutuante[] = []
  private fila: { t: number; ev: Evento }[] = []
  private relogio = 0
  /** Tempo real, dos textos e do tremor. */
  private tempoTotal = 0
  /** Tempo das figuras e dos efeitos, que para no golpe forte e depois recupera. */
  private tempoCena = 0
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

  constructor(private app: Application) {
    this.efeitos = new Efeitos(this.camadaEfeitos, this.camadaSolo, (d, p, f, m) => this.animar(d, p, f, m), () => this.tempoTotal)
    this.cenario = new Cenario(this.altura, this.chao)
    this.mundo.addChild(this.cenario.fundo, this.aura, this.camadaSolo, this.camadaAtores, this.cenario.frente, this.camadaEfeitos, this.camadaAchado)
    app.stage.addChild(this.mundo, this.textos, this.textosAchado)
    app.ticker.add(this.tick)
  }

  /** Ajusta a cena ao espaço disponível; telas estreitas usam um palco mais curto. */
  redimensionar(l: number, a: number) {
    this.largura = Math.max(560, (l / a) * this.altura)
    const escala = Math.min(l / this.largura, a / this.altura)
    this.escala = escala
    this.topo = l < 640 ? 64 / escala : 0
    this.mundo.scale.set(escala)
    this.textos.scale.set(escala)
    this.textosAchado.scale.set(escala)
    this.origem = { x: (l - this.largura * escala) / 2, y: (a - this.altura * escala) / 2 }
    this.mundo.position.set(this.origem.x, this.origem.y)
    this.textos.position.set(this.origem.x, this.origem.y)
    this.textosAchado.position.set(this.origem.x, this.origem.y)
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
    }, { forte: true })
  }

  /** O grupo parado na escola. */
  descansar(grupo: Lutador[]) {
    this.deixados.clear()
    this.mostrar(grupo)
  }

  private mostrar(lutadores: Lutador[], guardarAchados = false) {
    this.fila = []
    this.aoTerminar = null
    this.acoes.clear()
    // Um efeito interrompido não pode continuar mexendo em figuras já removidas.
    this.animacoes = guardarAchados ? this.animacoes.filter((an) => an.fica) : []
    if (!guardarAchados) for (const c of [this.camadaAchado, this.textosAchado]) for (const f of c.removeChildren()) f.destroy({ children: true })
    this.flutuantes = []
    this.corAura = null
    for (const f of this.camadaAtores.removeChildren()) f.destroy({ children: true })
    for (const f of this.camadaEfeitos.removeChildren()) f.destroy({ children: true })
    for (const f of this.camadaSolo.removeChildren()) f.destroy({ children: true })
    for (const f of this.textos.removeChildren()) f.destroy({ children: true })
    this.serenar()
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

  /** `chefe` troca o anúncio do andar pela apresentação: inteira na primeira vez, curta quando se repete. */
  tocar(r: ResultadoBatalha, aoTerminar: () => void, titulo: string, travessia: boolean, chefe?: 'inteira' | 'curta') {
    const dono = chefe && r.lutadores.find((l) => l.lado === 'inimigos' && ehChefe(l))
    this.mostrar(r.lutadores, true)
    for (const l of r.lutadores) if (l.vida > 0) this.deixados.delete(l.id)
    // O primeiro golpe sai assim que os dois lados se encontram, sem esperar parado a primeira ação carregar.
    const primeira = r.eventos.find((e) => e.tipo === 'acao')?.t ?? 0
    // A espera é a mesma com menos animação: a escolha não pode deixar o jogo mais rápido nem mais lento.
    this.relogio = primeira - (travessia ? TRAVESSIA : 1.1)
    if (dono) this.apresentar(titulo, this.atores.get(dono.id)!, chefe)
    else this.anunciar(titulo, '#ffe08a', travessia ? 1.7 : 1.3)
    if (this.calmo) this.surgir()
    else if (travessia) this.atravessar()
    else this.entrarEmCena()
    this.fila = r.eventos
      .map((ev) => ({ ev, t: ev.tipo === 'acao' || ev.tipo === 'aura' ? ev.t : ev.t + (ev.tipo === 'fim' ? 1.1 : VIAGEM) }))
      .sort((a, b) => a.t - b.t)
    this.aoTerminar = aoTerminar
  }

  /** Em que ponto da luta a cena está, em segundos; negativo enquanto o grupo chega. */
  get ponto() { return this.relogio }

  /** Pula para outro ponto da luta, sem mostrar golpe por golpe o que passou. */
  adiantar(ponto: number) {
    if (ponto <= this.relogio) return this.recolherAchados()
    this.relogio = ponto
    this.pulando = true
    this.serenar()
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
    this.pulando = false
  }

  /** Quem volta à aba não encontra o aviso de uma luta antiga. */
  private recolherAchados() {
    const antigos = this.animacoes.filter((an) => an.fica)
    this.animacoes = this.animacoes.filter((an) => !an.fica)
    for (const an of antigos) { an.passo(1); an.fim?.() }
  }

  /** Nada de tremor nem de parada pela metade. */
  private serenar() {
    this.tremor = this.parado = this.divida = 0
  }

  /** Com menos animação ninguém caminha: os inimigos só aparecem. */
  private surgir() {
    for (const a of this.atores.values()) {
      if (a.dados.lado === 'grupo') continue
      a.raiz.alpha = 0
      this.animar(0.2, (p) => { a.raiz.alpha = p })
    }
  }

  /** Nome do chefe numa faixa do lado do grupo, sem cobrir ninguém, e a silhueta dele se iluminando ao chegar. */
  private apresentar(nome: string, chefe: Ator, modo: 'inteira' | 'curta') {
    const cor = corDoChefe(chefe.dados)
    const inteira = modo === 'inteira'
    const L = this.largura
    // Na tela pequena a legenda não pode passar para baixo de 12 pontos.
    const corpo = Math.max(16, 12.5 / this.escala)
    // Tudo numa linha só: ela cabe entre o quadro do andar e a cabeça do grupo.
    const grande = this.topo ? 20 / this.escala : 34
    const legenda = new Text({ text: 'Chefe da Ruína', style: { fontFamily: 'Figtree Variable, sans-serif', fontSize: corpo, fontWeight: '800', fill: cor }, resolution: 2 })
    const t = new Text({ text: nome, style: { fontFamily: 'Caprasimo, Georgia, serif', fontSize: grande, fill: '#fff3dc', stroke: { color: '#0a1d22', width: 5, join: 'round' } }, resolution: 2 })
    const escala = Math.min(1, (L * 0.8 - legenda.width - 60) / t.width)
    const alto = grande * 1.3
    const largo = legenda.width + t.width * escala + 36
    // Começa fora do palco e termina em ponta, na direção de quem chega.
    const faixa = new Graphics().poly([-90, 0, largo + 6, 0, largo + 36, alto * 0.42, largo + 14, alto, -90, alto]).fill({ color: '#0a1d22', alpha: 0.86 })
      .poly([-90, alto - 4, largo + 16, alto - 4, largo + 14, alto, -90, alto]).fill(cor)
    legenda.anchor.set(0, 0.5)
    legenda.position.set(16, alto / 2 - 1)
    t.anchor.set(0, 0.5)
    t.position.set(legenda.width + 26, alto / 2 - 2)
    t.scale.set(escala)
    const c = new Container()
    c.addChild(faixa, legenda, t)
    c.y = this.topo || 74 / this.escala
    c.alpha = 0
    this.textos.addChild(c)
    const dura = APRESENTA[modo]
    this.animar(dura, (p) => {
      const s = p * dura
      const chega = Math.min(1, s / 0.28)
      const sai = Math.min(1, (dura - s) / 0.22)
      c.alpha = Math.min(1, chega * 1.6, sai)
      c.x = this.calmo ? 0 : -(largo + 60) * (1 - chega) ** 3 - 40 * (1 - sai)
      t.scale.set(this.calmo ? escala : escala * (0.75 + 0.25 * saltar(Math.min(1, Math.max(0, s - 0.1) / 0.3))))
    }, () => c.destroy({ children: true }), { real: true })
    if (inteira) this.soar('chefe')
    if (this.calmo) return
    let chegou = false
    if (inteira) chefe.figura.tint = SILHUETA
    this.animar(TRAVESSIA, (p) => {
      if (inteira) chefe.figura.tint = mistura(SILHUETA, Math.min(1, Math.max(0, (p - REVELA) / 0.12)))
      if (chegou || p < (inteira ? REVELA : 0.86)) return
      chegou = true
      // O peso dele chega antes do golpe: chão, pó e luz.
      const x = chefe.x + chefe.entrada
      this.tremer(inteira ? 0.7 : 0.45)
      this.efeitos.onda(x, chefe.y, cor, inteira ? 230 : 140, 0.6)
      this.efeitos.poeira(x, chefe.y, inteira ? 12 : 6, 130)
      if (inteira) this.efeitos.clarao(x, chefe.y - chefe.altura * 0.5, cor, 360, 0.6, 0.7, 'maior')
    }, () => { chefe.figura.tint = 0xffffff }, { forte: true })
  }

  private soar(efeito: Efeito) {
    if (!this.pulando) this.aoSoar?.(efeito)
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
      }, undefined, { forte: true })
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
    }, () => t.destroy(), { real: true })
  }

  /**
   * Mostra o que o andar rendeu, uma linha por achado; item raro ou melhor ganha festa.
   * Na vitória, tudo fica do lado que os inimigos deixaram vazio: a luta seguinte já começou quando a festa acaba,
   * e a faixa de um chefe ocupa o outro lado.
   */
  mostrarAchados(linhas: { texto: string; cor: string; raridade?: Destaque['raridade'] }[], vitoria: boolean, destaque?: Destaque) {
    const x = this.largura * (this.topo ? 0.85 : 0.76)
    const alto = Math.max(this.chao - 26, this.topo + 62)
    if (destaque) {
      const epico = destaque.raridade !== 'raro'
      this.efeitos.achado(this.camadaAchado, x, alto, this.chao + 90, destaque.tipo, COR_RARIDADE[destaque.raridade], epico, destaque.raridade === 'lendario')
      if (epico) this.tremer(destaque.raridade === 'lendario' ? 0.8 : 0.5)
    }
    const cabe = this.largura * (vitoria ? 0.43 : 0.92)
    let y = vitoria ? alto + (destaque ? 54 : 0) : Math.max(112, this.topo + 84)
    for (const { texto, cor, raridade } of linhas) {
      const epico = raridade === 'epico' || raridade === 'lendario'
      const t = new Text({ text: texto, style: { fontFamily: 'Figtree Variable, sans-serif', fontSize: raridade === 'lendario' ? 34 : epico ? 30 : 24, fontWeight: '800', fill: cor, stroke: { color: '#0a1d22', width: 6 } }, resolution: 2 })
      t.anchor.set(0.5)
      t.scale.set(Math.min(1, cabe / t.width))
      const escala = t.scale.x
      if (epico) y += 5
      const base = y
      y += epico ? 35 : 30
      t.position.set(vitoria ? Math.min(x, this.largura - 10 - t.width / 2) : this.largura / 2, base)
      this.textosAchado.addChild(t)
      this.animar(epico ? 2.1 : 1.5, (p) => {
        if (!this.calmo) t.y = base + 16 * (1 - Math.min(1, p * 6))
        t.scale.set(epico && !this.calmo ? escala * (0.6 + 0.4 * saltar(p * 6)) : escala)
        t.alpha = Math.min(1, p * 8, (1 - p) * 4)
      }, () => t.destroy(), { real: true, fica: true })
    }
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

  private animar(dura: number, passo: (p: number) => void, fim?: () => void, marcas?: Marcas) {
    if (this.pulando) { passo(1); fim?.(); return }
    // O primeiro passo sai já: o que nasce no meio de um quadro não aparece cru, fora do lugar e do tamanho.
    passo(0)
    this.animacoes.push({ inicio: marcas?.real ? this.tempoTotal : this.tempoCena, dura, passo, fim, ...marcas })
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

  private flutuar(a: Ator, texto: string, cor: string, tamanho = 20, titulo = false, salta = false) {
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
      if (salta && !this.calmo) t.scale.set(1 + 0.45 * Math.max(0, 1 - p * 6) ** 2)
    }, () => t.destroy(), { real: true })
  }

  private centro(a: Ator) {
    return { x: a.x + a.figura.x + (a.altura > 160 ? -24 : 0), y: a.y + a.figura.y - a.altura * 0.5 }
  }

  private saida(a: Ator) {
    return { x: a.x + a.figura.x + a.desenho.ponta.x, y: a.y + a.figura.y + a.desenho.ponta.y }
  }

  private tremer(abalo: number) {
    if (!this.calmo && !this.pulando) this.tremor = Math.max(this.tremor, abalo)
  }

  /** Tremor e parada de um momento forte. O relógio da luta nunca para: só as figuras seguram a pose. */
  private pesar({ abalo, parada }: { abalo: number; parada: number }) {
    this.tremer(abalo)
    if (this.calmo || this.pulando || (this.tempoTotal < this.proximaParada && parada < PESO.quedaDoChefe.parada)) return
    this.parado = Math.max(this.parado, parada)
    this.proximaParada = this.tempoTotal + ENTRE_PARADAS
  }

  private derrubar(a: Ator, jaCaido = false) {
    const s = a.dados.lado === 'grupo' ? -1 : 1
    const some = a.dados.lado === 'inimigos' || !!a.dados.dono
    const chefe = ehChefe(a.dados)
    const passo = (p: number) => {
      if (!some) {
        a.figura.rotation = s * p * 1.45
        a.figura.alpha = 1 - p * 0.45
      } else if (this.calmo) a.figura.alpha = 1 - p
      else if (chefe) {
        // Estremece de pé e só então desaba.
        const cai = Math.max(0, (p - 0.45) / 0.55)
        a.figura.x = Math.sin(p * 46) * 6 * (1 - p)
        a.figura.alpha = 1 - cai ** 2
        a.figura.scale.set(1 + cai * 0.22, 1 - cai * 0.62)
      } else {
        // Achata com o golpe antes de sumir.
        const amassa = Math.max(0, 1 - p * 3) * 0.16
        a.figura.alpha = 1 - p * p
        a.figura.scale.set((1 - p * 0.3) * (1 + amassa), (1 - p * 0.3) * (1 - amassa))
      }
    }
    a.vida = 0
    a.escudo = 0
    // O chefe avança para onde ele caiu, e os dois nomes se misturariam.
    a.nome.visible = false
    this.atualizarBarra(a)
    if (a.luz) a.luz.visible = false
    if (!jaCaido) {
      const cor = COR_ELEMENTO[a.dados.elemento ?? 'neutro']
      if (some) this.efeitos.fumaca(a.x, a.y - a.altura * 0.4, Math.min(80, a.altura * 0.6))
      if (chefe) {
        this.pesar(PESO.quedaDoChefe)
        this.efeitos.quedaDoChefe(a.x, a.y - a.altura * 0.5, a.altura, a.y, elementoDoChefe(a.dados), corDoChefe(a.dados))
      } else if (!a.dados.dono) {
        this.pesar(PESO.quedaComum)
        this.efeitos.onda(a.x, a.y, some ? cor : '#ff9d9d', 80)
        this.efeitos.poeira(a.x, a.y, 5, 55)
      }
    }
    if (jaCaido) passo(1)
    else this.animar(chefe ? 0.7 : 0.5, passo, () => { if (some && a.vida <= 0) a.raiz.visible = a.nome.visible = false })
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
        this.acoes.set(ev.autor, ev.t)
        const s = a.dados.lado === 'grupo' ? 1 : -1
        const braco = a.desenho.braco
        if (ev.feitico) {
          this.soar(`magia-${ev.elemento}`)
          this.flutuar(a, ev.nome, COR_ELEMENTO[ev.elemento], 16, true)
          this.efeitos.circulo(a.x, a.y, ev.elemento)
          const alvos = ev.alvos.map(ator)
          const outros = alvos.filter((x) => x !== a)
          if (ev.alvos.length > 1) {
            const xs = alvos.map((x) => x.x)
            this.efeitos.area(Math.min(...xs) - 50, Math.max(...xs) + 50, this.chao + 90, ev.elemento)
            if (a.altura > 160) this.tremer(0.35)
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
        const autor = ev.autor ? this.atores.get(ev.autor) : undefined
        // Pela hora da ação, a queimadura que o chefe deixou não conta como golpe dele.
        const doChefe = !!autor && autor !== a && ehChefe(autor.dados) && this.acoes.get(ev.autor!) === ev.t
        const lado = a.dados.lado === 'grupo' ? -1 : 1
        a.vida = ev.vida
        a.escudo = ev.escudo
        this.atualizarBarra(a)
        if (ev.resistiu) this.flutuar(a, `${ev.valor} resistiu`, '#c9d8d4', 16)
        // Amarelo vivo, que aparece até sobre os monstros de fogo; o crítico, aqui, se vê no tamanho e no tremor.
        else if (ev.fraqueza) this.flutuar(a, `${ev.valor} fraco!`, '#fff04d', ev.critico ? 28 : 18, false, ev.critico)
        else this.flutuar(a, ev.critico ? `${ev.valor}!` : `${ev.valor}`, a.dados.lado === 'grupo' ? '#ff9d9d' : ev.critico ? '#ffe08a' : '#ffffff', ev.critico ? 30 : 21, false, ev.critico)
        const c = this.centro(a)
        this.efeitos.impacto(c.x, c.y, ev.elemento, ev.critico, lado)
        if (ev.critico) this.efeitos.estouro(c.x, c.y, '#fff1d0', doChefe ? 135 : 115)
        // Golpe do chefe empurra o chão: onda e pó nos pés de quem apanhou.
        if (doChefe) {
          this.efeitos.onda(a.x, a.y, COR_ELEMENTO[ev.elemento], ev.critico ? 130 : 95)
          this.efeitos.poeira(a.x, a.y, ev.critico ? 9 : 6, 70)
        }
        if (ev.critico || doChefe) this.pesar(ev.critico && doChefe ? PESO.criticoDoChefe : doChefe ? PESO.chefe : PESO.critico)
        this.soar(ev.critico ? 'critico' : doChefe ? 'pancada' : 'golpe')
        // Num corpo grande, avermelhar a cada golpe pisca metade da tela: nele a cor quase não muda.
        const ferido = a.altura > 160 ? 0xffd8d0 : 0xff9a8a
        const forca = ev.critico ? 20 : doChefe ? 16 : 0
        this.animar(forca ? 0.32 : 0.22, (p) => {
          // O golpe forte já começa com a figura empurrada: é a pose que a parada segura.
          a.tranco = this.calmo ? 0 : forca ? lado * forca * (1 - p) ** 2 : lado * Math.sin(p * Math.PI) * 9 + Math.sin(p * Math.PI * 5) * 3 * (1 - p)
          a.figura.tint = p < 0.6 ? ferido : 0xffffff
        }, () => { a.tranco = 0; a.figura.tint = 0xffffff })
        break
      }
      case 'cura': {
        const a = ator(ev.alvo)
        this.soar('cura')
        a.vida = ev.vida
        this.atualizarBarra(a)
        this.flutuar(a, `+${ev.valor}`, '#a9f57e')
        this.efeitos.clarao(a.x, a.y - a.altura / 2, COR_ELEMENTO.vida, 140, 0.5, 0.45)
        this.efeitos.graos(a.x, a.y - a.altura * 0.4, 'vida', 8, 0.5)
        break
      }
      case 'escudo': {
        const a = ator(ev.alvo)
        this.soar('escudo')
        a.escudo = ev.escudo
        this.atualizarBarra(a)
        this.efeitos.anel(a.x, a.y - a.altura / 2, '#bfe6ff', 46)
        break
      }
      case 'descontrole': {
        const a = ator(ev.autor)
        this.soar('falha')
        this.flutuar(a, 'Descontrole!', COR_ELEMENTO.sombra, 19)
        this.efeitos.impacto(a.x, a.y - a.altura / 2, 'sombra', true, 1)
        this.tremer(0.4)
        break
      }
      case 'esquiva': {
        const a = ator(ev.alvo)
        this.soar('esquiva')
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
      case 'queda': {
        const a = ator(ev.alvo)
        this.soar(ehChefe(a.dados) ? 'queda-chefe' : 'queda')
        this.derrubar(a)
        this.avancarInimigos()
        break
      }
      case 'fim': {
        this.soar(ev.vitoria ? 'vitoria' : 'derrota')
        this.anunciar(ev.vitoria ? 'Vitória!' : 'O grupo caiu', ev.vitoria ? '#ffe08a' : '#ff9d9d', 1.2)
        if (ev.vitoria && !this.calmo) for (const a of this.atores.values()) {
          if (a.dados.lado !== 'grupo' || a.vida <= 0) continue
          this.animar(0.9, (p) => {
            a.figura.y = -Math.abs(Math.sin(p * Math.PI * 2)) * 16
            if (a.desenho.braco) a.desenho.braco.rotation = -Math.sin(p * Math.PI) * 0.7
          }, undefined, { forte: true })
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
    const calmo = menosAnimacao()
    if (calmo !== this.calmo) this.mudarCalma(calmo)
    this.tempoTotal += dt
    this.relogio += dt
    // A parada segura só as figuras; o relógio acima segue, e elas o alcançam logo depois.
    const segura = Math.min(dt, this.parado)
    this.parado -= segura
    this.divida += segura
    const anda = dt - segura
    const recupera = Math.min(this.divida, anda * RECUPERA)
    this.divida -= recupera
    this.tempoCena += anda + recupera
    while (this.fila.length && this.fila[0]!.t <= this.relogio) this.executar(this.fila.shift()!.ev)

    const ativas = this.animacoes
    this.animacoes = []
    for (const an of ativas) {
      const p = Math.min(1, ((an.real ? this.tempoTotal : this.tempoCena) - an.inicio) / an.dura)
      an.passo(p)
      if (p >= 1) an.fim?.()
      else this.animacoes.push(an)
    }

    const t = this.tempoTotal
    if (!this.calmo) {
      this.cenario.quadro(t)
      for (const a of this.atores.values()) {
        if (a.vida <= 0) continue
        const tc = this.tempoCena + a.fase
        a.desenho.quadro?.(tc)
        a.figura.scale.y = 1 + Math.sin(tc * 2.6) * 0.014
        if (a.luz) a.luz.alpha = (a.altura > 160 ? 0.3 : 0.55) + Math.sin(tc * 4) * 0.08
      }
    }
    this.tremor = Math.max(0, this.tremor - dt * ACALMA)
    // Ondas somadas, e não sorteio a cada quadro, que vira chiado. A leve aproximação esconde a borda do palco.
    const k = this.tremor ** 2
    const zoom = this.escala * (1 + 0.036 * k)
    this.mundo.scale.set(zoom)
    this.mundo.position.set(
      this.origem.x + (this.largura / 2) * (this.escala - zoom) + Math.sin(t * 51) * Math.cos(t * 23) * 9 * k * this.escala,
      this.origem.y + (this.altura / 2) * (this.escala - zoom) + Math.sin(t * 67 + 1) * 6 * k * this.escala,
    )

    // Barra, escudo e nome acompanham quem anda.
    for (const a of this.atores.values()) {
      a.barra.position.copyFrom(a.figura.position)
      // A barra de quem é alto desce o bastante para não ficar atrás do quadro do andar.
      if (this.topo && !barraNoChao(a.dados)) a.barra.y = Math.max(a.barra.y, this.topo + 26 + a.altura - a.y)
      a.bolha.position.copyFrom(a.figura.position)
      a.raiz.position.set(a.x + a.entrada + a.tranco, a.y)
      // A barra do chefe vai para a direita, até a borda do palco, longe do nome do aluno da frente.
      const recuo = barraNoChao(a.dados) ? Math.max(0, Math.min(56, this.largura - 98 - a.x)) : 0
      a.barra.x += recuo
      a.nome.position.set(a.raiz.x + a.figura.x + recuo, a.y + a.figura.y + 9)
    }
    this.desenharAura(t)
  }

  /** O jogador trocou a preferência no meio da luta: o que era movimento forte termina agora. */
  private mudarCalma(calmo: boolean) {
    this.calmo = calmo
    this.cenario.acalmar(calmo)
    if (!calmo) return
    this.serenar()
    const fortes = this.animacoes.filter((an) => an.forte)
    this.animacoes = this.animacoes.filter((an) => !an.forte)
    for (const an of fortes) { an.passo(1); an.fim?.() }
    for (const a of this.atores.values()) if (a.vida > 0) a.figura.scale.y = 1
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
