import { describe, expect, it } from 'vitest'
import {
  atributosDe, CHANCE_EXTRA, CHANCE_RARIDADE, criarAluno, criarSorte, equiparMelhores, EXTRA_PREFERIDO, gerarItem, JEITO, LENDARIOS, NOME_RARIDADE, novoJogo, pontuar, precoDe, raridadeDe, simularBatalha, vender,
  type Dom, type Item, type Raridade,
} from '../src/index.ts'

const RARIDADES = Object.keys(NOME_RARIDADE) as Raridade[]
const lendario = (dom: Dom): Item => {
  const [nome, { tipo }] = Object.entries(LENDARIOS).find(([, l]) => l.dom === dom)!
  return { id: dom, nome, tipo, raridade: 'lendario', nivel: 10, bonus: { vida: 1 } }
}

describe('raridade', () => {
  it('quanto melhor, mais difícil, e as chances somam 100%', () => {
    const chances = RARIDADES.map((r) => CHANCE_RARIDADE[r])
    expect(chances).toEqual([...chances].sort((a, b) => b - a))
    expect(chances.reduce((a, b) => a + b)).toBe(100)
    const n = 100_000
    for (const r of RARIDADES) expect(Array.from({ length: n }, (_, i) => raridadeDe(i / n)).filter((x) => x === r).length / n * 100).toBeCloseTo(CHANCE_RARIDADE[r], 1)
  })
  it('é a mesma em todos os andares', () => {
    for (let s = 0; s < 500; s++) expect(new Set([1, 10, 20, 30].map((andar) => gerarItem('i', andar, criarSorte(s)).raridade)).size).toBe(1)
  })
  it('quanto maior, mais forte o item do mesmo andar', () => {
    const valor = Object.fromEntries(RARIDADES.map((r) => [r, [] as number[]]))
    for (let s = 0; s < 20_000; s++) { const i = gerarItem('i', 12, criarSorte(s)); if (i.tipo === 'manto') valor[i.raridade]!.push(pontuar(i.bonus)) }
    const medias = RARIDADES.map((r) => valor[r]!.reduce((a, b) => a + b) / valor[r]!.length)
    for (let k = 1; k < medias.length; k++) expect(medias[k]! / medias[k - 1]!, RARIDADES[k]).toBeGreaterThan(1.1)
  })
})

describe('o jeito de cada item', () => {
  const achados = Array.from({ length: 40_000 }, (_, s) => gerarItem('i', 1 + (s % 30), criarSorte(s))).filter((i) => i.raridade !== 'lendario')
  const media = (nome: string, conta: (i: Item) => number) => { const l = achados.filter((i) => i.nome === nome && i.nivel > 5 && Object.keys(i.bonus).length === 2); return l.reduce((s, i) => s + conta(i), 0) / l.length }
  it('todo item soma os dois atributos do tipo, e nenhum tira', () => {
    const doTipo = { cajado: ['poder', 'critico'], manto: ['vida', 'defesa'], amuleto: ['velocidade', 'controle'] }
    for (const i of achados) { expect(Object.keys(i.bonus)).toEqual(expect.arrayContaining(doTipo[i.tipo])); for (const v of Object.values(i.bonus)) expect(v).toBeGreaterThan(0) }
  })
  it('o terceiro atributo aparece mais nos melhores, e puxa para o preferido do item', () => {
    for (const r of ['comum', 'incomum', 'raro', 'epico'] as const) {
      const l = achados.filter((i) => i.raridade === r)
      expect(Math.abs(l.filter((i) => Object.keys(i.bonus).length === 3).length / l.length * 100 - CHANCE_EXTRA[r]), r).toBeLessThan(5)
    }
    for (const [nome, extra] of Object.entries(EXTRA_PREFERIDO)) {
      const l = achados.filter((i) => i.nome === nome && Object.keys(i.bonus).length === 3)
      expect(l.filter((i) => i.bonus[extra]).length / l.length, nome).toBeGreaterThan(0.55)
    }
  })
  it('os quatro do mesmo tipo valem quase o mesmo, com atributos bem diferentes', () => {
    for (const jeitos of Object.values(JEITO)) {
      const nomes = Object.keys(jeitos)
      expect(Object.values(jeitos).reduce((a, b) => a + b) / 4).toBeCloseTo(1, 5)
      const forcas = nomes.map((n) => media(n, (i) => pontuar(i.bonus)))
      expect(Math.max(...forcas) / Math.min(...forcas)).toBeLessThan(1.06)
    }
    expect(media('Cajado de Jacarandá', (i) => i.bonus.poder!)).toBeGreaterThan(media('Cajado Torto', (i) => i.bonus.poder!) * 1.1)
    expect(media('Cajado Torto', (i) => i.bonus.critico!)).toBeGreaterThan(media('Cajado de Jacarandá', (i) => i.bonus.critico!) * 2.5)
  })
})

describe('lendários', () => {
  it('têm nome próprio do tipo certo e nascem travados', () => {
    const achados = Array.from({ length: 20_000 }, (_, s) => gerarItem(`i${s}`, 8, criarSorte(s))).filter((i) => i.raridade === 'lendario')
    expect(new Set(achados.map((i) => i.nome))).toEqual(new Set(Object.keys(LENDARIOS)))
    for (const i of achados) { expect(LENDARIOS[i.nome]!.tipo).toBe(i.tipo); expect(Object.keys(i.bonus), 'dois extras diferentes').toHaveLength(4) }
    const e = { ...novoJogo(5, 0), itens: achados }
    expect(vender(e, achados.map((i) => i.id)).itens).toHaveLength(achados.length)
    expect(precoDe(achados[0]!)).toBeGreaterThan(0)
  })
  it('achado comum mais forte não toma sozinho o lugar de um lendário', () => {
    const base = novoJogo(5, 0)
    const forte: Item = { id: 'f', nome: 'Manto de Linho', tipo: 'manto', raridade: 'comum', nivel: 30, bonus: { vida: 900 } }
    const e = { ...base, alunos: base.alunos.map((a) => ({ ...a, equipamentos: { manto: lendario('mare') } })), itens: [forte] }
    expect(equiparMelhores(e, ['f'])).toEqual(e)
    expect(equiparMelhores(e).itens.map((i) => i.id)).toEqual(['mare'])
  })
  const lutar = (dom: Dom | null, semente: number) => {
    const a = { ...criarAluno('a', 'elementos', 12, criarSorte(2), [], ['fogo', null, null]), equipamentos: dom ? { [lendario(dom).tipo]: lendario(dom) } : {} }
    return { a, r: simularBatalha({ grupo: [a], inimigos: ['rato', 'rato', 'rato'], andar: 9, semente }) }
  }
  const soma = (dom: Dom | null, conta: (x: ReturnType<typeof lutar>) => number) => Array.from({ length: 80 }, (_, s) => conta(lutar(dom, s))).reduce((x, y) => x + y)
  const lutas = (dom: Dom | null, tipo: 'cura' | 'escudo' | 'queda') => soma(dom, ({ r }) => r.eventos.filter((v) => v.tipo === tipo && v.alvo === 'a').length)
  it('cada um muda a luta do seu jeito', () => {
    const porTempo = (dom: Dom | null, feitico: boolean) => soma(dom, ({ r }) => r.eventos.filter((v) => v.tipo === 'acao' && v.autor === 'a' && (!feitico || v.feitico)).length) / soma(dom, ({ r }) => r.duracao)
    const queima = (dom: Dom | null) => soma(dom, ({ r }) => r.eventos.filter((v) => v.tipo === 'dano' && v.autor === 'a').length)
    expect(porTempo('pressa', false)).toBeGreaterThan(porTempo(null, false) * 1.06)
    expect(porTempo('trilha', true)).toBeGreaterThan(porTempo(null, true) * 1.08)
    expect(queima('brasa')).toBeGreaterThan(queima(null))
    expect(lutas('canto', 'cura')).toBeGreaterThan(lutas(null, 'cura'))
    expect(lutas('mare', 'escudo')).toBe(lutas(null, 'escudo') + 80)
  })
  it('o manto da Mula levanta quem ia cair, uma vez só', () => {
    for (let s = 0; s < 80; s++) {
      const { a, r } = lutar('folego', s)
      const voltas = r.eventos.filter((v) => v.tipo === 'cura' && v.alvo === 'a' && v.autor === 'a' && v.valor >= Math.round(Math.round(atributosDe(a).vida) * 0.25) - 1)
      expect(voltas.length).toBeLessThanOrEqual(1)
      if (r.eventos.some((v) => v.tipo === 'queda' && v.alvo === 'a')) expect(voltas).toHaveLength(1)
    }
  })
})
