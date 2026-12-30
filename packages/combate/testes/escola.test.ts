import { describe, expect, it } from 'vitest'
import { comprarRuna, construir, corrupcaoAoChegar, custoConstrucao, custoRuna, novoJogo, type EstadoJogo } from '../src/index.ts'

describe('escola', () => {
  it('construções e runas compradas cobram o preço e têm limite', () => {
    let e: EstadoJogo = { ...novoJogo(5, 0), ouro: 1e6 }
    for (let k = 0; k < 9; k++) e = construir(e, 'laboratorio')
    expect(e.construcoes.laboratorio).toBe(5)
    expect(custoConstrucao(e, 'laboratorio')).toBeNull()
    expect(corrupcaoAoChegar(e.construcoes, 10)).toBeLessThan(corrupcaoAoChegar(novoJogo(5, 0).construcoes, 10))
    expect(comprarRuna(e, 'sombra')).toBe(e)
    const c = comprarRuna(e, 'agua')
    expect(c.runas.agua).toBe(e.runas.agua + 1)
    expect(c.ouro).toBe(e.ouro - custoRuna(e, 'agua'))
    expect(custoRuna(c, 'agua')).toBeGreaterThan(custoRuna(e, 'agua'))
    const pobre = { ...e, ouro: 0 }
    expect(comprarRuna(pobre, 'agua')).toBe(pobre)
  })
})
