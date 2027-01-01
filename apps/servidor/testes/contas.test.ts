import { sql } from 'kysely'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { lerConfig } from '../src/comum/config.ts'
import { cookieDe, criarConta, ENDERECO, envio, jogada, montarServidor, salvo, SENHA, type Servidor } from './apoio.ts'

let s: Servidor
beforeAll(async () => { s = await montarServidor({ google: { id: 'id-de-teste', segredo: 'x' } }) }, 60_000)
afterAll(() => s.fechar())

const eu = async (cookie?: string) => (await s.pedir('/api/eu', { cookie })).json() as Promise<{ conta: null | { nome: string; email: string; confirmado: boolean }; google: boolean }>
const entrar = (email: string, password: string, ip = '10.0.0.1') => s.pedir('/api/auth/sign-in/email', { metodo: 'POST', corpo: { email, password }, ip })

describe('contas', () => {
  it('cria a conta, sai e entra de novo', async () => {
    expect((await eu()).conta).toBeNull()
    const { cookie, email } = await criarConta(s, undefined, 'Iara Maria')
    expect((await eu(cookie)).conta).toMatchObject({ nome: 'Iara', email, confirmado: false })
    await s.pedir('/api/auth/sign-out', { metodo: 'POST', corpo: {}, cookie })
    expect((await eu(cookie)).conta).toBeNull()
    expect((await entrar(email, 'senha-errada')).status).toBe(401)
    const r = await entrar(email, SENHA)
    expect(r.status).toBe(200)
    expect((await eu(cookieDe(r))).conta).toMatchObject({ email })
  })

  it('o código da página não lê o cookie, e a senha não fica legível no banco', async () => {
    const r = await s.pedir('/api/auth/sign-up/email', { metodo: 'POST', corpo: { name: 'Bento', email: 'bento@exemplo.com', password: SENHA }, ip: '10.2.0.1' })
    expect(r.headers.getSetCookie()[0]).toMatch(/HttpOnly/i)
    expect(r.headers.getSetCookie()[0]).toMatch(/SameSite=Lax/i)
    const linhas = await s.db.selectFrom('acessos' as never).selectAll().execute()
    expect(JSON.stringify(linhas)).not.toContain(SENHA)
  })

  it('recusa senha curta e e-mail que já tem conta', async () => {
    const { email } = await criarConta(s)
    const nova = (corpo: object, ip: string) => s.pedir('/api/auth/sign-up/email', { metodo: 'POST', corpo: { name: 'Ana', email: 'ana@exemplo.com', password: SENHA, ...corpo }, ip })
    expect((await nova({ password: 'curta' }, '10.3.0.1')).status).toBe(400)
    expect((await nova({ email }, '10.3.0.2')).status).toBe(422)
  })

  it('segura quem tenta adivinhar a senha', async () => {
    const { email } = await criarConta(s)
    const respostas: number[] = []
    for (let i = 0; i < 10; i++) respostas.push((await entrar(email, `errada-${i}-errada`, '10.9.9.9')).status)
    expect(respostas.slice(0, 8)).toEqual(Array(8).fill(401))
    expect(respostas.at(-1)).toBe(429)
    // Inventar o IP no pedido não abre novas tentativas; quem está em outro lugar continua entrando.
    expect((await s.pedir('/api/auth/sign-in/email', { metodo: 'POST', corpo: { email, password: SENHA }, ip: '10.9.9.9', cabecalhos: { 'x-forwarded-for': '1.2.3.4, 10.9.9.9', 'x-ip-conferido': '1.2.3.4' } })).status).toBe(429)
    expect((await entrar(email, SENHA, '10.9.9.8')).status).toBe(200)
  })

  it('troca a senha esquecida pelo e-mail, uma vez só, e sai dos outros aparelhos', async () => {
    const { cookie, email } = await criarConta(s)
    const pedir = (e: string) => s.pedir('/api/auth/request-password-reset', { metodo: 'POST', corpo: { email: e }, ip: '10.4.0.1' })
    expect((await pedir(email)).status).toBe(200)
    // Não conta a ninguém quais e-mails têm conta.
    expect((await pedir('ninguem@exemplo.com')).status).toBe(200)
    const cartas = s.cartas.filter((c) => c.assunto.startsWith('Trocar'))
    expect(cartas.map((c) => c.para)).toEqual([email])
    const token = /\?senha=(\S+)/.exec(cartas[0]!.texto)![1]!
    const trocar = () => s.pedir('/api/auth/reset-password', { metodo: 'POST', corpo: { newPassword: 'outra-senha-boa', token: decodeURIComponent(token) }, ip: '10.4.0.1' })
    expect((await trocar()).status).toBe(200)
    expect((await trocar()).status).toBe(400)
    expect((await eu(cookie)).conta).toBeNull()
    expect((await entrar(email, SENHA, '10.4.0.2')).status).toBe(401)
    expect((await entrar(email, 'outra-senha-boa', '10.4.0.2')).status).toBe(200)
  })

  it('confirma o e-mail pelo endereço da carta', async () => {
    const { cookie, email } = await criarConta(s)
    const carta = s.cartas.find((c) => c.para === email && c.assunto.startsWith('Confirme'))!
    const url = new URL(/http\S+/.exec(carta.texto)![0])
    expect(url.origin).toBe(ENDERECO)
    await s.pedir(url.pathname + url.search)
    expect((await eu(cookie)).conta).toMatchObject({ confirmado: true })
  })

  it('leva ao Google com o endereço de retorno certo', async () => {
    expect((await eu()).google).toBe(true)
    const r = await s.pedir('/api/auth/sign-in/social', { metodo: 'POST', corpo: { provider: 'google', callbackURL: '/' } })
    const url = new URL(((await r.json()) as { url: string }).url)
    expect(url.hostname).toBe('accounts.google.com')
    expect(url.searchParams.get('redirect_uri')).toBe(`${ENDERECO}/api/auth/callback/google`)
  })

  it('apagar a conta pede a senha e leva junto a partida', async () => {
    const { cookie, id } = await criarConta(s)
    await s.pedir('/api/partida', { metodo: 'PUT', cookie, corpo: { conta: id, ...envio(0, salvo(jogada())) } })
    const contar = async () => Promise.all((['partidas', 'alunos', 'itens'] as const).map(async (t) => (await s.db.selectFrom(t).select('usuario_id').execute()).length))
    expect(Math.min(...await contar())).toBeGreaterThan(0)
    expect((await s.pedir('/api/auth/delete-user', { metodo: 'POST', cookie, corpo: { password: 'errada-errada' } })).ok).toBe(false)
    expect((await s.pedir('/api/auth/delete-user', { metodo: 'POST', cookie, corpo: { password: SENHA } })).status).toBe(200)
    expect(await contar()).toEqual([0, 0, 0])
    expect((await eu(cookie)).conta).toBeNull()
  })

  it('quem joga sempre não sai da conta', async () => {
    const { cookie, id } = await criarConta(s)
    expect((await s.pedir('/api/eu', { cookie })).headers.getSetCookie()).toEqual([])
    await sql`update sessoes set "expiresAt" = now() + interval '20 days' where "userId" = ${id}`.execute(s.db)
    expect((await s.pedir('/api/eu', { cookie })).headers.getSetCookie().join()).toMatch(/session_token=.*Max-Age=2592000/)
  })

  it('depois de 30 dias sem jogar, pede para entrar de novo', async () => {
    const { cookie, id } = await criarConta(s)
    await sql`update sessoes set "expiresAt" = "expiresAt" - interval '29 days' where "userId" = ${id}`.execute(s.db)
    expect((await eu(cookie)).conta).not.toBeNull()
    await sql`update sessoes set "expiresAt" = "expiresAt" - interval '31 days' where "userId" = ${id}`.execute(s.db)
    expect((await eu(cookie)).conta).toBeNull()
  })

  it('outro site não mexe na conta', async () => {
    const { cookie } = await criarConta(s)
    for (const caminho of ['/api/partida', '/api/auth/sign-out']) {
      expect((await s.pedir(caminho, { metodo: caminho.endsWith('a') ? 'PUT' : 'POST', cookie, corpo: {}, cabecalhos: { origin: 'https://outro.test' } })).status).toBe(403)
    }
    expect((await eu(cookie)).conta).not.toBeNull()
  })
})

describe('configuração', () => {
  const completa = { NODE_ENV: 'production', ENDERECO: 'https://jogo.test/', BANCO: 'postgres://x', SEGREDO: 'a'.repeat(32) }
  it('em produção, não liga sem o que é obrigatório', () => {
    for (const falta of ['ENDERECO', 'BANCO', 'SEGREDO']) expect(() => lerConfig({ ...completa, [falta]: '' })).toThrow(falta)
    expect(() => lerConfig({ ...completa, SEGREDO: 'curto' })).toThrow('32')
    // Esquecer o NODE_ENV não libera o segredo de desenvolvimento.
    expect(() => lerConfig({ ENDERECO: 'https://jogo.test', BANCO: 'x' })).toThrow('SEGREDO')
    expect(lerConfig({})).toMatchObject({ producao: false })
    expect(lerConfig(completa)).toMatchObject({ endereco: 'https://jogo.test', google: undefined, email: undefined })
  })
})

it('com dois intermediários, cada pessoa tem o seu limite', async () => {
  const dois = await montarServidor({ intermediarios: 2 })
  const tentar = (quem: string) => dois.pedir('/api/auth/sign-in/email', { metodo: 'POST', corpo: { email: 'a@exemplo.com', password: 'errada-errada' }, cabecalhos: { 'x-forwarded-for': `9.9.9.9, ${quem}, 172.16.0.1` } })
  for (let i = 0; i < 9; i++) await tentar('10.0.0.5')
  expect((await tentar('10.0.0.5')).status).toBe(429)
  expect((await tentar('10.0.0.6')).status).toBe(401)
  await dois.fechar()
}, 60_000)
