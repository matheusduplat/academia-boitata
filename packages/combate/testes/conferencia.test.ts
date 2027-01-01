import { describe, expect, it } from 'vitest'
import { concluirBatalha, criarSorte, gerarItem, iniciarExpedicao, melhorado, novoJogo, porQueNaoPode, ritmoEstranho, seguir, type EstadoJogo } from '../src/index.ts'

const jogar = (e: EstadoJogo, lutas: number) => { for (let i = 0; i < lutas; i++) e = seguir(concluirBatalha(iniciarExpedicao(e))); return e }

describe('conferência do servidor', () => {
  it('aceita partidas jogadas de verdade', () => {
    for (const semente of [1, 2, 3]) {
      let e = novoJogo(semente, 0)
      for (let i = 0; i < 6; i++) { expect(porQueNaoPode(e)).toBeNull(); const antes = e; e = jogar(e, 15); expect(ritmoEstranho(antes, e, 15 * 10)).toBeNull() }
    }
  })

  it('aceita qualquer item que o jogo gera, em qualquer andar e com toda melhoria', () => {
    const sorte = criarSorte(4)
    const itens = Array.from({ length: 6000 }, (_, i) => { let item = gerarItem(`i-${i}`, 1 + (i % 30), sorte); for (let m = 0; m < i % 6; m++) item = melhorado(item); return item })
    expect(porQueNaoPode({ ...novoJogo(1, 0), itens })).toBeNull()
  })

  it('recusa o que o jogo nunca faria', () => {
    const e = jogar(novoJogo(1, 0), 5)
    const bom = gerarItem('bom', 5, criarSorte(1))
    const casos: [string, EstadoJogo][] = [
      ['item', { ...e, itens: [{ ...bom, bonus: { poder: 5000 } }] }],
      ['item', { ...e, itens: [{ ...bom, nivel: 99 }] }],
      ['item repetido', { ...e, itens: [bom, bom] }],
      ['andar', { ...e, maiorAndar: 31 }],
      ['quantidade', { ...e, ouro: 1e10 }],
      ['textos', { ...e, itens: [{ ...bom, nome: 'x'.repeat(500) }] }],
    ]
    for (const [motivo, partida] of casos) expect(porQueNaoPode(partida)).toBe(motivo)
    for (const lixo of [null, {}, 'oi', { ...e, alunos: null }]) expect(porQueNaoPode(lixo)).toBe('formato')
  })

  it('estranha andar e ouro que não cabem no tempo', () => {
    const e = novoJogo(1, 0)
    expect(ritmoEstranho(e, { ...e, maiorAndar: 20 }, 10)).toBe('andares')
    expect(ritmoEstranho(e, { ...e, ouro: 900_000 }, 60)).toBe('ouro')
  })
})
