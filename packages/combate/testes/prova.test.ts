import { describe, expect, it } from 'vitest'
import { chanceDePassar, prontoParaProva, criarSorte, gerarItem } from '../src/index.ts'
import { aluno } from './apoio.ts'

describe('prova', () => {
  it('a chance de passar cresce com nível e itens, e não muda sem motivo', () => {
    const fraco = aluno('a', 'elementos', { nivel: 20, runas: ['vento', 'vento', null] })
    const forte = { ...fraco, nivel: 40, equipamentos: { [gerarItem('i', 15, criarSorte(2), true).tipo]: gerarItem('i', 15, criarSorte(2), true) } }
    expect(chanceDePassar(fraco)).toBeLessThan(0.5)
    expect(chanceDePassar(forte)).toBeGreaterThan(chanceDePassar(fraco))
    expect(chanceDePassar(fraco)).toBe(chanceDePassar(fraco))
  })
  it('abre no nível 20, uma vez só', () => {
    expect(prontoParaProva(aluno('a', 'runas', { nivel: 19 }))).toBe(false)
    expect(prontoParaProva(aluno('a', 'runas', { nivel: 20 }))).toBe(true)
    expect(prontoParaProva(aluno('a', 'runas', { nivel: 20, mestre: true }))).toBe(false)
  })
})
