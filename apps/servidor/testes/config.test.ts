import { expect, it } from 'vitest'
import { lerConfig } from '../src/comum/config.ts'

it('aceita o endereço do site com ou sem https:// e barra no fim', () => {
  const ler = (ENDERECO: string) => lerConfig({ ENDERECO, BANCO: 'postgres://a', SEGREDO: 'x'.repeat(32) }).endereco
  for (const e of ['https://jogo.com.br', 'jogo.com.br', ' jogo.com.br/ ', 'https://jogo.com.br//']) expect(ler(e)).toBe('https://jogo.com.br')
  expect(ler('http://localhost:4180')).toBe('http://localhost:4180')
})
