import { describe, expect, it } from 'vitest'
import {
  atributosDe, CHANCE_RARIDADE, criarAluno, criarSorte, equiparMelhores, gerarItem, LENDARIOS, NOME_RARIDADE, novoJogo, precoDe, raridadeDe, simularBatalha, vender,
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
    for (let s = 0; s < 20_000; s++) { const i = gerarItem('i', 12, criarSorte(s)); if (i.tipo === 'manto') valor[i.raridade]!.push(i.bonus.vida!) }
    for (let k = 1; k < RARIDADES.length; k++) expect(Math.min(...valor[RARIDADES[k]!]!)).toBeGreaterThan(valor[RARIDADES[k - 1]!]!.reduce((a, b) => a + b) / valor[RARIDADES[k - 1]!]!.length)
  })
})

describe('lendários', () => {
  it('têm nome próprio do tipo certo e nascem travados', () => {
    const achados = Array.from({ length: 20_000 }, (_, s) => gerarItem(`i${s}`, 8, criarSorte(s))).filter((i) => i.raridade === 'lendario')
    expect(new Set(achados.map((i) => i.nome))).toEqual(new Set(Object.keys(LENDARIOS)))
    for (const i of achados) expect(LENDARIOS[i.nome]!.tipo).toBe(i.tipo)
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
