import { AFINIDADE, atributosDe, mestresPorPoder } from './alunos.ts'
import { feiticoDasRunas } from './feiticos.ts'
import { ACOES_DO_FEITICO_PROPRIO, HEROIS } from './herois.ts'
import { ESPECIES, poderDoAndar, vidaDoAndar } from './ruinas.ts'
import { lendarioDe } from './itens.ts'
import { criarSorte } from './sorte.ts'
import type { Aluno, Atributos, Dom, Elemento, EspecieInimigo, Evento, Feitico, HeroiId, Lutador, ResultadoBatalha } from './tipos.ts'

const TICK = 0.22
const MEDIDOR_CHEIO = 1000
/** A partir daqui os inimigos ficam mais fortes a cada tick, para nenhuma luta ser eterna. */
const TICK_FURIA = 260
const TICK_LIMITE = 900
const RECARGA = 2
/** Golpe comum dos alunos, em partes do Poder mágico. */
const GOLPE = 1
/** Quem resiste a um elemento sofre metade; quem é fraco, um quarto a mais. */
export const DANO_RESISTIDO = 0.5
export const DANO_NA_FRAQUEZA = 1.25
/** Ações do dono até a criatura derrotada voltar. */
const VOLTA_DA_CRIATURA = 4
export const CHANCE_MIRAGEM = 0.15
const MIRAGEM_DA_AURA = 0.1

export const NOME_CRIATURA: Record<Elemento, string> = {
  fogo: 'Raposa de Brasa', agua: 'Raposa de Maré', vento: 'Raposa de Vento', vida: 'Raposa de Broto', sombra: 'Raposa de Sombra', neutro: 'Espírito Antigo',
}

/** Inimigos cujo golpe comum tem elemento. */
const ELEMENTO_DO_GOLPE: Partial<Record<EspecieInimigo, Elemento>> = { vela: 'fogo', boitata: 'fogo', lampiao: 'fogo', mula: 'fogo', polvora: 'fogo', ipupiara: 'agua' }

interface Unidade extends Lutador {
  at: Atributos
  escudo: number
  medidor: number
  recarga: number
  acoes: number
  queima: { dano: number; turnos: number; autor?: string }
  lento: number
  vulneravel: number
  magia: { feitico: Feitico; reforco: number } | null
  corajoso: boolean
  heroi?: HeroiId
  /** Poderes dos itens lendários. */
  dons: Dom[]
  /** Contagem para a criatura voltar. */
  retorno: number
}

export interface EntradaBatalha {
  grupo: Aluno[]
  inimigos: EspecieInimigo[]
  andar: number
  semente: number
  vidas?: Record<string, number>
  corrupcao?: number
  /** Bônus de Vida e Poder mágico do grupo; 0,1 vale 10%. */
  determinacao?: number
}

/** Corrupção fortalece os feitiços e, no que passa do Controle, faz com que falhem. */
export const forcaDaCorrupcao = (corrupcao: number) => 1 + corrupcao / 100
export const chanceDeFalha = (corrupcao: number, controle: number) => Math.min(0.6, Math.max(0, corrupcao - controle) / 100)

/** Função pura: a mesma entrada gera sempre a mesma lista de eventos. */
export function simularBatalha(entrada: EntradaBatalha): ResultadoBatalha {
  const { grupo, inimigos, andar, semente, vidas = {}, determinacao = 0 } = entrada
  const sorte = criarSorte(semente)
  const eventos: Evento[] = []
  let corrupcao = entrada.corrupcao ?? 0
  let tick = 0
  const t = () => Math.round(tick * TICK * 100) / 100

  const nova = (l: Lutador, at: Atributos, extra: Partial<Unidade> = {}): Unidade => ({
    ...l, at, escudo: 0, medidor: sorte.entre(0, 500), recarga: 0, acoes: 0,
    queima: { dano: 0, turnos: 0 }, lento: 0, vulneravel: 0, magia: null, corajoso: false, dons: [], retorno: 0, ...extra,
  })

  const alunos = grupo.map((al) => {
    const base = atributosDe(al)
    const at = { ...base, vida: base.vida * (1 + determinacao), poder: base.poder * (1 + determinacao) }
    const vidaMaxima = Math.round(at.vida)
    return nova(
      { id: al.id, nome: al.nome, lado: 'grupo', materia: al.materia, mestre: al.mestre, vida: Math.round(vidaMaxima * (vidas[al.id] ?? 1)), vidaMaxima },
      at, { magia: feiticoDasRunas(al.runas), corajoso: al.traco === 'corajoso', heroi: al.heroi, dons: Object.values(al.equipamentos).flatMap((i) => lendarioDe(i)?.dom ?? []) },
    )
  })
  const chamar = (dono: Unidade, elemento: Elemento, sufixo: string, forca = 1): Unidade => {
    const vidaMaxima = Math.round(dono.at.vida * 0.42 * forca)
    const at = { ...dono.at, vida: vidaMaxima, poder: dono.at.poder * 0.46 * forca, defesa: dono.at.defesa, velocidade: 105 }
    return nova({ id: `${sufixo}-${dono.id}`, nome: NOME_CRIATURA[elemento], lado: 'grupo', dono: dono.id, elemento, vida: vidaMaxima, vidaMaxima }, at)
  }
  const criaturas = grupo.flatMap((al, i) => {
    const u = alunos[i]!
    if (al.materia !== 'invocacao' || u.vida <= 0) return []
    return [chamar(u, al.runas.find((r) => r !== null) ?? 'neutro', 'criatura')]
  })
  const mestreInicial = mestresPorPoder(grupo).find((m) => (vidas[m.id] ?? 1) > 0)
  if (mestreInicial?.materia === 'invocacao') criaturas.push(chamar(alunos.find((u) => u.id === mestreInicial.id)!, 'neutro', 'espirito', 0.8))
  /** Alunos e criaturas; a luta só continua enquanto houver um aluno de pé. */
  const aliados = [...alunos, ...criaturas]

  const oponentes = inimigos.map((especie, i) => {
    const { nome, base } = ESPECIES[especie]
    const at = { ...base, vida: base.vida * vidaDoAndar(andar), poder: base.poder * poderDoAndar(andar), defesa: base.defesa * (1 + (andar - 1) * 0.06) }
    const vidaMaxima = Math.round(at.vida)
    return nova({ id: `${especie}-${i}`, nome, lado: 'inimigos', especie, vida: vidaMaxima, vidaMaxima }, at)
  })
  const todos = [...aliados, ...oponentes]
  const lutadores: Lutador[] = todos.map(({ id, nome, lado, materia, especie, mestre, heroi, dono, elemento, vida, vidaMaxima }) => ({ id, nome, lado, materia, especie, mestre, heroi, dono, elemento, vida, vidaMaxima }))

  const vivos = (us: Unidade[]) => us.filter((u) => u.vida > 0)
  const fracao = (u: Unidade) => u.vida / u.vidaMaxima
  const maisFerido = () => vivos(alunos).reduce((x, y) => (fracao(y) < fracao(x) ? y : x))

  const ordemMestres = mestresPorPoder(grupo).map((m) => m.id)
  let lider: Unidade | null = null
  const atualizarAura = () => {
    const novo = ordemMestres.map((id) => alunos.find((u) => u.id === id)!).find((u) => u.vida > 0) ?? null
    if (novo === lider) return
    lider = novo
    eventos.push({ t: t(), tipo: 'aura', lider: novo?.id ?? null, materia: novo?.materia ?? null })
  }
  const aura = () => (lider as Unidade | null)?.materia ?? null

  /** Quem está agindo agora; é a quem o relatório credita o que acontecer. */
  let agindo: string | undefined
  const proteger = (u: Unidade, valor: number) => {
    // O teto impede que escudos se acumulem sem limite.
    u.escudo = Math.min(Math.round(u.escudo + valor), Math.round(u.vidaMaxima * 0.5))
    eventos.push({ t: t(), tipo: 'escudo', autor: agindo, alvo: u.id, escudo: u.escudo })
  }
  const curar = (u: Unidade, valor: number) => {
    const real = Math.min(Math.round(valor), u.vidaMaxima - u.vida)
    if (real <= 0) return
    u.vida += real
    eventos.push({ t: t(), tipo: 'cura', autor: agindo, alvo: u.id, valor: real, vida: u.vida })
  }
  const ferir = (u: Unidade, bruto: number, elemento: Elemento, critico = false) => {
    if (u.vida <= 0) return 0
    const especie = u.especie ? ESPECIES[u.especie] : undefined
    const resistiu = elemento !== 'neutro' && especie?.resiste === elemento
    const fraqueza = elemento !== 'neutro' && especie?.fraco === elemento
    let valor = Math.max(1, Math.round(bruto * (resistiu ? DANO_RESISTIDO : fraqueza ? DANO_NA_FRAQUEZA : 1)))
    const total = valor
    const absorvido = Math.min(u.escudo, valor)
    u.escudo -= absorvido
    valor -= absorvido
    const salvo = u.vida <= valor && u.dons.includes('folego')
    u.vida = Math.max(salvo ? 1 : 0, u.vida - valor)
    eventos.push({ t: t(), tipo: 'dano', autor: agindo, alvo: u.id, valor: total, critico, resistiu, fraqueza, vida: u.vida, escudo: u.escudo, elemento })
    if (salvo) {
      u.dons = u.dons.filter((d) => d !== 'folego')
      const antes = agindo
      agindo = u.id
      curar(u, u.vidaMaxima * 0.25)
      agindo = antes
    }
    if (u.vida === 0) {
      eventos.push({ t: t(), tipo: 'queda', alvo: u.id })
      if (u.dono) u.retorno = VOLTA_DA_CRIATURA
      else if (u.lado === 'grupo') atualizarAura()
    }
    return total
  }
  /** Miragens não se somam: vale um ilusionista de pé, mais a aura. */
  const chanceDeErro = () => (alunos.some((u) => u.vida > 0 && u.materia === 'ilusao') ? CHANCE_MIRAGEM : 0) + (aura() === 'ilusao' ? MIRAGEM_DA_AURA : 0)

  const atacar = (autor: Unidade, alvo: Unidade, mult: number, elemento: Elemento, ignoraDefesa = false) => {
    if (autor.lado === 'inimigos') {
      const erro = chanceDeErro()
      if (erro > 0 && sorte.chance(erro)) {
        eventos.push({ t: t(), tipo: 'esquiva', alvo: alvo.id })
        return 0
      }
    }
    const critico = sorte.chance(autor.at.critico / 100)
    let d = autor.at.poder * mult * sorte.entre(0.9, 1.1) * (critico ? 1.6 : 1)
    if (!ignoraDefesa) d *= 50 / (50 + alvo.at.defesa)
    if (alvo.vulneravel > 0) d *= 1.25
    if (autor.corajoso && fracao(autor) < 0.5) d *= 1.2
    if (autor.lado === 'inimigos' && tick > TICK_FURIA) d *= 1 + (tick - TICK_FURIA) * 0.01
    const total = ferir(alvo, d, elemento, critico)
    if (autor.lado === 'grupo' && total > 0 && alvo.vida > 0 && aura() === 'elementos' && sorte.chance(0.25)) {
      alvo.queima = { dano: Math.max(alvo.queima.dano, autor.at.poder * 0.2), turnos: 3, autor: agindo }
    }
    if (autor.dons.includes('brasa') && total > 0 && alvo.vida > 0 && sorte.chance(0.35)) alvo.queima = { dano: Math.max(alvo.queima.dano, autor.at.poder * 0.25), turnos: 3, autor: agindo }
    return total
  }

  const lancar = (u: Unidade, { feitico: x, reforco }: NonNullable<Unidade['magia']>) => {
    const ofensivo = x.alvo === 'inimigo' || x.alvo === 'inimigos'
    const alvos = x.alvo === 'inimigos' ? vivos(oponentes) : x.alvo === 'aliados' ? vivos(aliados)
      : x.alvo === 'aliado' ? [maisFerido()] : [escolherInimigo(x.elemento)]
    eventos.push({ t: t(), tipo: 'acao', autor: u.id, nome: x.nome, feitico: true, elemento: x.elemento, alvos: alvos.map((y) => y.id) })
    // O descontrole nasce da corrupção que passa do Controle de quem lança.
    if (sorte.chance(chanceDeFalha(corrupcao, u.at.controle))) {
      eventos.push({ t: t(), tipo: 'descontrole', autor: u.id })
      ferir(u, u.at.poder * 0.8, 'sombra')
      return
    }
    corrupcao = Math.min(100, corrupcao + (x.corrupcao ?? 0))
    const forcaMagica = reforco * forcaDaCorrupcao(corrupcao)
    const afim = (k: 'dano' | 'cura' | 'escudo') => AFINIDADE[u.materia!][k]
    for (const alvo of alvos) {
      if (x.dano) {
        const total = atacar(u, alvo, x.dano * forcaMagica * afim('dano'), x.elemento, x.ignoraDefesa)
        if (x.dreno && total > 0 && u.vida > 0) curar(u, total * x.dreno)
        if (alvo.vida > 0 && total > 0) {
          if (x.queima) alvo.queima = { dano: u.at.poder * x.queima * forcaMagica, turnos: 3, autor: agindo }
          if (x.lento) alvo.lento = 2
          if (x.vulneravel) alvo.vulneravel = 2
        }
      }
      if (!ofensivo && x.cura) curar(alvo, u.at.poder * x.cura * forcaMagica * afim('cura'))
      if (!ofensivo && x.escudo) proteger(alvo, u.at.poder * x.escudo * forcaMagica * afim('escudo'))
    }
  }

  /** Foca o inimigo com menos vida, evitando os que resistem ao elemento quando há opção. */
  const escolherInimigo = (elemento: Elemento) => {
    const v = vivos(oponentes)
    const abertos = v.filter((o) => elemento === 'neutro' || ESPECIES[o.especie!].resiste !== elemento)
    return (abertos.length ? abertos : v).reduce((x, y) => (y.vida < x.vida ? y : x))
  }

  const valeLancar = (x: Feitico) => {
    if (x.dano) return true
    if (x.cura && fracao(maisFerido()) < 1) return true
    return !!x.escudo && vivos(aliados).some((u) => u.escudo < u.vidaMaxima * 0.15)
  }

  const agirCriatura = (u: Unidade) => {
    const elemento = u.elemento ?? 'neutro'
    const alvo = escolherInimigo(elemento)
    eventos.push({ t: t(), tipo: 'acao', autor: u.id, nome: 'Mordida', feitico: false, elemento, alvos: [alvo.id] })
    atacar(u, alvo, 1, elemento)
  }

  const agirGrupo = (u: Unidade) => {
    for (const c of criaturas) {
      if (c.dono !== u.id || c.vida > 0 || --c.retorno > 0) continue
      c.vida = c.vidaMaxima
      c.escudo = 0
      c.queima.turnos = 0
      eventos.push({ t: t(), tipo: 'invocar', autor: u.id, alvo: c.id, vida: c.vida })
    }
    if (u.heroi && u.acoes % ACOES_DO_FEITICO_PROPRIO === 0) {
      lancar(u, { feitico: HEROIS[u.heroi].feitico, reforco: 1 })
      return
    }
    if (u.magia && u.recarga <= 0 && valeLancar(u.magia.feitico)) {
      u.recarga = u.dons.includes('trilha') && sorte.chance(0.35) ? 1 : RECARGA
      lancar(u, u.magia)
      return
    }
    const alvo = escolherInimigo('neutro')
    eventos.push({ t: t(), tipo: 'acao', autor: u.id, nome: 'Ataque', feitico: false, elemento: 'neutro', alvos: [alvo.id] })
    atacar(u, alvo, GOLPE, 'neutro')
  }

  const agirInimigo = (u: Unidade) => {
    const v = vivos(aliados)
    const especial =
      u.especie === 'boitata' && u.acoes % 3 === 0 ? { nome: 'Olhos de Brasa', elemento: 'fogo' as const, mult: fracao(u) < 0.5 ? 1.15 : 0.85, queima: 0.12 }
      : u.especie === 'zelador' && u.acoes % 4 === 0 ? { nome: 'Molho de Chaves', elemento: 'neutro' as const, mult: 0.8, queima: 0 }
      : u.especie === 'bonde' && u.acoes % 4 === 0 ? { nome: 'Sineta Assombrada', elemento: 'neutro' as const, mult: 0.7, queima: 0 }
      : u.especie === 'mula' && u.acoes % 3 === 0 ? { nome: 'Atropelo', elemento: 'fogo' as const, mult: 0.75, queima: 0.08 }
      : u.especie === 'capitao' && u.acoes % 4 === 0 ? { nome: 'Fogo, Canhões!', elemento: 'neutro' as const, mult: 0.75, queima: 0 }
      : u.especie === 'ipupiara' && u.acoes % 3 === 0 ? { nome: 'Maré Alta', elemento: 'agua' as const, mult: 0.75, queima: 0 }
      : null
    if (especial) {
      eventos.push({ t: t(), tipo: 'acao', autor: u.id, nome: especial.nome, feitico: true, elemento: especial.elemento, alvos: v.map((y) => y.id) })
      for (const alvo of v) {
        // Quem desvia do golpe também escapa do que vem com ele.
        if (atacar(u, alvo, especial.mult, especial.elemento) <= 0) continue
        if (u.especie === 'ipupiara' && alvo.vida > 0) alvo.lento = 2
        if (especial.queima && alvo.vida > 0) alvo.queima = { dano: u.at.poder * especial.queima, turnos: 3, autor: agindo }
      }
      return
    }
    // Guardiões de Runas atraem a maior parte dos golpes.
    const guardioes = v.filter((y) => y.materia === 'runas')
    const alvo = guardioes.length && sorte.chance(0.6) ? sorte.escolher(guardioes) : sorte.escolher(v)
    const elemento = ELEMENTO_DO_GOLPE[u.especie!] ?? 'neutro'
    eventos.push({ t: t(), tipo: 'acao', autor: u.id, nome: 'Golpe', feitico: false, elemento, alvos: [alvo.id] })
    atacar(u, alvo, 1, elemento)
  }

  const agir = (u: Unidade) => {
    u.acoes++
    if (u.queima.turnos > 0) {
      u.queima.turnos--
      agindo = u.queima.autor
      ferir(u, u.queima.dano, 'fogo')
      if (u.vida <= 0) return
    }
    agindo = u.dono ?? u.id
    if (u.dono) agirCriatura(u)
    else if (u.lado === 'grupo') {
      agirGrupo(u)
      if (u.vida > 0 && u.dons.includes('canto')) curar(maisFerido(), u.at.poder * 0.3)
      if (u.dons.includes('pressa') && sorte.chance(0.15)) u.medidor += MEDIDOR_CHEIO
    }
    else agirInimigo(u)
    u.recarga--
    u.lento--
    u.vulneravel--
  }

  const acabou = () => vivos(alunos).length === 0 || vivos(oponentes).length === 0

  atualizarAura()
  if (aura() === 'runas') for (const u of vivos(aliados)) proteger(u, u.vidaMaxima * 0.12)

  for (const u of vivos(alunos)) if (u.dons.includes('mare')) { agindo = u.id; proteger(u, u.vidaMaxima * 0.25) }

  while (!acabou() && tick < TICK_LIMITE) {
    tick++
    for (const u of todos) {
      if (u.vida <= 0) continue
      // Com menos da metade da vida, a Mula dispara.
      const disparada = u.especie === 'mula' && fracao(u) < 0.5 ? 1.25 : 1
      u.medidor += u.at.velocidade * (u.lento > 0 ? 0.7 : 1) * disparada
      if (u.medidor < MEDIDOR_CHEIO) continue
      u.medidor -= MEDIDOR_CHEIO
      agir(u)
      if (acabou()) break
    }
  }

  const vitoria = vivos(oponentes).length === 0 && vivos(alunos).length > 0
  eventos.push({ t: t(), tipo: 'fim', vitoria })
  return {
    lutadores, eventos, vitoria, corrupcao, duracao: t(),
    progresso: 1 - oponentes.reduce((s, o) => s + o.vida, 0) / oponentes.reduce((s, o) => s + o.vidaMaxima, 0),
    vidas: Object.fromEntries(alunos.map((u) => [u.id, fracao(u)])),
  }
}
