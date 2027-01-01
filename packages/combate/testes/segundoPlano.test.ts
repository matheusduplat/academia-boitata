import { describe, expect, it } from 'vitest'
import { AUSENCIA_MAXIMA, batalhaDaExpedicao, criarAluno, criarSorte, iniciarExpedicao, jogarEmSegundoPlano, novoJogo, receberSoneca } from '../src/index.ts'

describe('jogo aberto em segundo plano', () => {
  const base = iniciarExpedicao({ ...novoJogo(5, 0), maiorAndar: 3, parada: 4 })

  it('luta de verdade: soma cada prêmio, abre andares e termina com uma luta em andamento', () => {
    const r = jogarEmSegundoPlano(base, 3600)
    expect(r.lutas).toBeGreaterThan(20)
    expect(r.estado.ouro).toBe(base.ouro + r.ouro)
    expect(r.estado.maiorAndar).toBeGreaterThan(base.maiorAndar)
    expect(r.estado.expedicao!.fase).toBe('lutando')
    expect(r.passou).toBeLessThan(batalhaDaExpedicao(r.estado.expedicao!).duracao)
  })
  it('dividir o tempo em pedaços dá o mesmo que esperar de uma vez', () => {
    const inteiro = jogarEmSegundoPlano(base, 1800)
    let [estado, passou] = [base, 0]
    for (let i = 0; i < 180; i++) ({ estado, passou } = jogarEmSegundoPlano(estado, 10, passou))
    expect(estado).toEqual(inteiro.estado)
    expect(passou).toBeCloseTo(inteiro.passou, 5)
  })
  it('rende bem mais que o Modo Soneca no mesmo tempo', () => {
    let [aberto, fechado] = [0, 0]
    for (let s = 1; s <= 20; s++) {
      const e = { ...novoJogo(s, 0), maiorAndar: 6, parada: 7 }
      aberto += jogarEmSegundoPlano(e, 3600).ouro
      fechado += receberSoneca(e, 3600_000).ganho!.ouro
    }
    expect(aberto).toBeGreaterThan(fechado * 2)
  })
  it('sem tempo para acabar a luta, nada muda', () => {
    const r = jogarEmSegundoPlano(base, 0.5, 0.25)
    expect(r.estado).toBe(base)
    expect([r.passou, r.lutas]).toEqual([0.75, 0])
  })
  it('atende o andar e a prova pedidos assim que a luta acaba', () => {
    const forte = criarAluno('aluno-1', 'elementos', 40, criarSorte(1), [], ['vento', 'vento', null])
    const e = iniciarExpedicao({ ...base, expedicao: null, alunos: base.alunos.map((a) => (a.id === forte.id ? forte : a)) })
    const dura = batalhaDaExpedicao(e.expedicao!).duracao
    const r = jogarEmSegundoPlano(e, dura, 0, { andar: 2, prova: 'aluno-1' })
    expect(r.estado.prova!.aluno.id).toBe('aluno-1')
    expect(r.pedidos).toEqual({ andar: 2, prova: null })
    const depois = jogarEmSegundoPlano(r.estado, 200, r.passou, r.pedidos)
    expect(depois.pedidos.andar).toBeNull()
    expect(depois.estado.prova).toBeNull()
    expect(depois.lutas).toBeGreaterThan(0)
  })
  it('uma ausência só vale até 8 horas e é calculada rápido', () => {
    const antes = performance.now()
    const r = jogarEmSegundoPlano(base, AUSENCIA_MAXIMA)
    expect(performance.now() - antes).toBeLessThan(5000)
    expect(jogarEmSegundoPlano(base, AUSENCIA_MAXIMA * 9)).toEqual(r)
  })
})
