import { describe, expect, it } from 'vitest'
import { novoJogo, receberSoneca, renderAberto, xpDoAndar } from '../src/index.ts'
import { totalRunas } from './apoio.ts'

describe('modo soneca', () => {
  it('a soneca exige andar vencido, tempo mínimo e tem teto de 8 horas', () => {
    const e = { ...novoJogo(5, 0), maiorAndar: 3 }
    expect(receberSoneca(novoJogo(5, 0), 1e7).ganho).toBeNull()
    expect(receberSoneca(e, 30_000).ganho).toBeNull()
    const h8 = receberSoneca(e, 8 * 3600_000)
    expect(receberSoneca(e, 80 * 3600_000).ganho).toEqual(h8.ganho)
    expect(h8.ganho!.noLimite).toBe(true)
    expect(receberSoneca(h8.estado, 8 * 3600_000).ganho).toBeNull()
  })
  it('a soneca rende 30% do jogo aberto e não avança andares', () => {
    const e = { ...novoJogo(5, 0), maiorAndar: 6, parada: 7 }
    const aberto = renderAberto(e, 7200)
    const { estado, ganho } = receberSoneca(e, 7200_000)
    expect(ganho!.ouro).toBe(Math.round(aberto.ouro * 0.3))
    expect(ganho!.xp).toBe(Math.round(aberto.xp * 0.3))
    expect([estado.maiorAndar, estado.parada, estado.derrotas]).toEqual([6, 7, 0])
    expect(estado.ouro).toBe(e.ouro + ganho!.ouro)
    expect(totalRunas(estado)).toBe(totalRunas(e) + ganho!.runas.length)
    expect(ganho!.itens.length).toBeGreaterThanOrEqual(2)
    expect(ganho!.itens.length).toBeLessThanOrEqual(3)
    expect(ganho!.niveis.length).toBeGreaterThan(0)
  })
  it('a soneca paga pela força de agora, e não pelos andares que o grupo ainda não alcançou', () => {
    // Quem está quase vencendo a Mula não pode receber como se já lutasse no Forte.
    const base = novoJogo(5, 0)
    const e = { ...base, maiorAndar: 19, parada: 20, alunos: base.alunos.map((a) => ({ ...a, nivel: 25 })) }
    const { ganho, estado } = receberSoneca(e, 3600_000)
    const lutas = ganho!.xp / (xpDoAndar(20) * 3)
    expect(lutas).toBeLessThan(3600 / 20)
    expect(ganho!.xp).toBeLessThan((3600 / 20) * xpDoAndar(21))
    expect(estado.grupo).toEqual(e.grupo)
    expect(estado.alunos).toHaveLength(e.alunos.length)
  })
})
