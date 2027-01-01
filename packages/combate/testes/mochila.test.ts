import { describe, expect, it } from 'vitest'
import { criarSorte, desfazerVenda, encaixarRuna, runasQueFaltam, travarItem, usarFeitico, equipar, equiparMelhores, gerarItem, melhorarEquipado, melhoriasNaMochila, novoJogo, passarItem, poderDeCombate, precoDe, vender, type EstadoJogo } from '../src/index.ts'
import { antiga, totalRunas } from './apoio.ts'

describe('mochila', () => {
  it('não cria nem perde runas ao encaixar', () => {
    let e: EstadoJogo = antiga(5)
    const total = totalRunas(e)
    e = encaixarRuna(e, 'aluno-1', 2, 'vida')
    e = encaixarRuna(e, 'aluno-1', 0, 'fogo')
    e = encaixarRuna(e, 'aluno-2', 2, 'sombra') // não possui
    expect(totalRunas(e)).toBe(total)
    expect(e.alunos[1]!.runas[2]).toBeNull()
    expect(Object.values(e.runas).every((n) => n >= 0)).toBe(true)
  })
  it('passar um item em uso não cria nem perde nada, e quem já tinha um troca', () => {
    const [a, b] = [1, 2].map((n) => ({ ...gerarItem(`i${n}`, 5, criarSorte(n + 3)), tipo: 'cajado' as const }))
    const e = equipar({ ...antiga(5), itens: [a!, b!] }, 'aluno-1', 'i1')
    const em = (x: EstadoJogo) => x.alunos.map((p) => p.equipamentos.cajado?.id)
    const passou = passarItem(e, 'aluno-1', 'aluno-2', 'cajado')
    expect(em(passou)).toEqual([undefined, 'i1', undefined])
    expect('cajado' in passou.alunos[0]!.equipamentos).toBe(false)
    const trocou = passarItem(equipar(passou, 'aluno-3', 'i2'), 'aluno-2', 'aluno-3', 'cajado')
    expect(em(trocou)).toEqual([undefined, 'i2', 'i1'])
    expect(passarItem(e, 'aluno-2', 'aluno-1', 'cajado')).toBe(e)
    expect(passarItem(e, 'aluno-1', 'aluno-1', 'cajado')).toBe(e)
  })
  it('equipar troca com a mochila e vender paga uma vez', () => {
    const [a, b] = [1, 2].map((n) => ({ ...gerarItem(`i${n}`, 5, criarSorte(n + 3)), tipo: 'cajado' as const }))
    let e: EstadoJogo = { ...novoJogo(5, 0), itens: [a!, b!] }
    e = equipar(equipar(e, 'aluno-1', 'i1'), 'aluno-1', 'i2')
    expect(e.itens.map((i) => i.id)).toEqual(['i1'])
    const v = vender(e, ['i1'])
    expect(v.ouro).toBeGreaterThan(0)
    expect(vender(v, ['i1']).ouro).toBe(v.ouro)
  })
  it('desfazer a venda devolve tudo, a menos que o ouro já tenha sido gasto', () => {
    const itens = [1, 2].map((n) => gerarItem(`i${n}`, 5, criarSorte(n + 3)))
    const e: EstadoJogo = { ...novoJogo(5, 0), ouro: 10, itens }
    const v = vender(e, ['i1', 'i2'])
    expect(desfazerVenda(v, itens)).toEqual(e)
    const gastou = { ...v, ouro: 0 }
    expect(desfazerVenda(gastou, itens)).toBe(gastou)
    // Desfazer duas vezes não duplica item.
    const uma = desfazerVenda({ ...v, ouro: 1e6 }, itens)
    expect(desfazerVenda(uma, itens)).toBe(uma)
  })
  it('item travado não é vendido, mas continua podendo ser usado', () => {
    const e = travarItem({ ...novoJogo(5, 0), itens: [gerarItem('i', 9, criarSorte(4))] }, 'i')
    expect(vender(e, ['i'])).toEqual(e)
    expect(equiparMelhores(e).itens).toHaveLength(0)
    expect(vender(travarItem(e, 'i'), ['i']).itens).toHaveLength(0)
  })
  it('usar um feitiço do grimório troca as runas sem criar, perder ou descobrir nada', () => {
    const base = antiga(5)
    const e: EstadoJogo = { ...base, descobertos: [...base.descobertos, 'fogo+vida'] }
    const u = usarFeitico(e, 'aluno-1', 'fogo+vida')
    expect(u.alunos[0]!.runas).toEqual(['fogo', 'vida', null])
    expect(totalRunas(u)).toBe(totalRunas(e))
    expect(u.descobertos).toEqual(e.descobertos)
    // As runas que ele já usa contam.
    expect(runasQueFaltam(e, 'aluno-1', 'agua+agua')).toEqual([])
    expect(runasQueFaltam(e, 'aluno-2', 'agua+agua')).toEqual(['agua', 'agua'])
    expect(usarFeitico(e, 'aluno-2', 'agua+agua')).toBe(e)
    expect(usarFeitico(e, 'aluno-1', 'vento+vida')).toBe(e)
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
    const fim = e.alunos.find((a) => a.id === 'aluno-1')!.equipamentos[item.tipo]!
    expect(fim.melhoria).toBe(5)
    for (const [k, v] of Object.entries(item.bonus)) expect(fim.bonus[k as 'vida']).toBeCloseTo(v * 1.6, 0)
    expect(precoDe(fim)).toBe(Math.round(precoDe(item) + gasto / 2))
    expect(melhorarEquipado({ ...e, ouro: 0 }, 'aluno-1', item.tipo).ouro).toBe(0)
  })
})
