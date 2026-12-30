import { describe, expect, it } from 'vitest'
import { criarSorte, encaixarRuna, equipar, equiparMelhores, gerarItem, melhorarEquipado, melhoriasNaMochila, novoJogo, poderDeCombate, precoDe, vender, type EstadoJogo } from '../src/index.ts'
import { totalRunas } from './apoio.ts'

describe('mochila', () => {
  it('não cria nem perde runas ao encaixar', () => {
    let e = novoJogo(5, 0)
    const total = totalRunas(e)
    e = encaixarRuna(e, 'aluno-1', 2, 'vida')
    e = encaixarRuna(e, 'aluno-1', 0, 'fogo')
    e = encaixarRuna(e, 'aluno-2', 2, 'sombra') // não possui
    expect(totalRunas(e)).toBe(total)
    expect(e.alunos[1]!.runas[2]).toBeNull()
    expect(Object.values(e.runas).every((n) => n >= 0)).toBe(true)
  })
  it('equipar troca com a mochila e vender paga uma vez', () => {
    const [a, b] = [1, 2].map((n) => ({ ...gerarItem(`i${n}`, 5, criarSorte(n)), tipo: 'cajado' as const }))
    let e: EstadoJogo = { ...novoJogo(5, 0), itens: [a!, b!] }
    e = equipar(equipar(e, 'aluno-1', 'i1'), 'aluno-1', 'i2')
    expect(e.itens.map((i) => i.id)).toEqual(['i1'])
    const v = vender(e, ['i1'])
    expect(v.ouro).toBeGreaterThan(0)
    expect(vender(v, ['i1']).ouro).toBe(v.ouro)
  })
  it('equipar os melhores nunca piora o grupo nem perde itens', () => {
    for (let s = 1; s < 60; s++) {
      const itens = Array.from({ length: 9 }, (_, i) => gerarItem(`i${i}`, 1 + (i % 9), criarSorte(s * 50 + i)))
      const e: EstadoJogo = { ...novoJogo(s, 0), itens }
      const d = equiparMelhores(e)
      const soma = (x: EstadoJogo) => x.alunos.reduce((t, a) => t + poderDeCombate(a), 0)
      const usados = d.alunos.flatMap((a) => Object.values(a.equipamentos))
      expect(soma(d)).toBeGreaterThan(soma(e))
      expect([...d.itens, ...usados].map((i) => i!.id).sort()).toEqual(itens.map((i) => i.id).sort())
      expect(melhoriasNaMochila(d)).toBe(0)
    }
  })
  it('melhorar um item cobra, para em +5 e devolve metade na venda', () => {
    const item = gerarItem('i', 6, criarSorte(4))
    let e: EstadoJogo = equipar({ ...novoJogo(5, 0), ouro: 1e6, itens: [item] }, 'aluno-1', 'i')
    let gasto = 0
    for (let k = 0; k < 8; k++) { const antes = e.ouro; e = melhorarEquipado(e, 'aluno-1', item.tipo); gasto += antes - e.ouro }
    const fim = e.alunos[0]!.equipamentos[item.tipo]!
    expect(fim.melhoria).toBe(5)
    for (const [k, v] of Object.entries(item.bonus)) expect(fim.bonus[k as 'vida']).toBeCloseTo(v * 1.6, 0)
    expect(precoDe(fim)).toBe(Math.round(precoDe(item) + gasto / 2))
    expect(melhorarEquipado({ ...e, ouro: 0 }, 'aluno-1', item.tipo).ouro).toBe(0)
  })
})
