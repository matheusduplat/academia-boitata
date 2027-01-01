import { expect, it } from 'vitest'
import { lerConfig } from '../src/comum/config.ts'

it('aceita o endereço do site com ou sem https:// e barra no fim', () => {
  const ler = (ENDERECO: string) => lerConfig({ ENDERECO, BANCO: 'postgres://a', SEGREDO: 'x'.repeat(32) }).endereco
  for (const e of ['https://jogo.com.br', 'jogo.com.br', ' jogo.com.br/ ', 'https://jogo.com.br//']) expect(ler(e)).toBe('https://jogo.com.br')
  expect(ler('http://localhost:4180')).toBe('http://localhost:4180')
})

it('monta o e-mail com campos separados, e só quando estão todos lá', () => {
  const env = { EMAIL_SERVIDOR: 'smtp.exemplo.com', EMAIL_USUARIO: 'jogo@exemplo.com', EMAIL_SENHA: 'abcd efgh' }
  expect(lerConfig(env).email).toEqual({ servidor: 'smtp.exemplo.com', porta: 465, usuario: 'jogo@exemplo.com', senha: 'abcd efgh', de: 'Academia Boitatá <jogo@exemplo.com>' })
  expect(lerConfig({ ...env, EMAIL_PORTA: '587', EMAIL_DE: 'Jogo <a@b.c>' }).email).toMatchObject({ porta: 587, de: 'Jogo <a@b.c>' })
  for (const falta of Object.keys(env)) expect(lerConfig({ ...env, [falta]: '' }).email).toBeUndefined()
})
