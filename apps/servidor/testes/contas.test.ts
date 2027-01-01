import { sql } from 'kysely'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { lerConfig } from '../src/comum/config.ts'
import { esquecerPessoas } from '../src/contas/registros.ts'
import { cookieDe, criarConta, ENDERECO, entrarComGoogle, envio, jogada, montarServidor, salvo, SENHA, type Servidor } from './apoio.ts'

let s: Servidor
beforeAll(async () => { s = await montarServidor({ google: { id: 'id-de-teste', segredo: 'x' } }) }, 60_000)
afterAll(() => s.fechar())

const eu = async (cookie?: string) => (await s.pedir('/api/eu', { cookie })).json() as Promise<{ conta: null | { id: string; senha: boolean; nome: string; email: string; confirmado: boolean }; google: boolean }>
const entrar = (email: string, password: string, ip = '10.0.0.1') => s.pedir('/api/auth/sign-in/email', { metodo: 'POST', corpo: { email, password }, ip })

describe('contas', () => {
  it('cria a conta, sai e entra de novo', async () => {
    expect((await eu()).conta).toBeNull()
    const { cookie, email } = await criarConta(s, undefined, 'Iara Maria')
    expect((await eu(cookie)).conta).toMatchObject({ nome: 'Iara Maria', email, confirmado: false })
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

  it('registra o último login', async () => {
    const { email, id } = await criarConta(s)
    const ultimo = async () => (await sql<{ em: Date }>`select "ultimoLogin" as em from usuarios where id = ${id}`.execute(s.db)).rows[0]!.em.getTime()
    const antes = await ultimo()
    expect(Date.now() - antes).toBeLessThan(60_000)
    await entrar(email, 'senha-errada', '10.5.0.1')
    expect(await ultimo()).toBe(antes)
    await entrar(email, SENHA, '10.5.0.1')
    expect(await ultimo()).toBeGreaterThan(antes)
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

  const usuario = async (email: string) => (await sql<{ id: string; apagadaEm: Date | null; apagadaPor: string | null }>`select id, "apagadaEm", "apagadaPor" from usuarios where email = ${email}`.execute(s.db)).rows
  const registros = async (id: string) => (await s.db.selectFrom('registros').select(['acao', 'feito_por']).where('usuario_id', '=', id).orderBy('id').execute())
  const apagar = (cookie: string, senha?: string) => s.pedir('/api/conta/apagar', { metodo: 'POST', cookie, corpo: { senha } })
  const cadastrar = (email: string, password = 'senha-nova-boa', name = 'Dandara') => s.pedir('/api/auth/sign-up/email', { metodo: 'POST', corpo: { name, email, password }, ip: '10.5.0.1' })

  it('apagar a conta pede a senha, marca quem apagou, e tira o progresso e os acessos', async () => {
    const { cookie, email, id } = await criarConta(s)
    await s.pedir('/api/partida', { metodo: 'PUT', cookie, corpo: { conta: id, ...envio(0, salvo(jogada())) } })
    const contar = async () => Promise.all((['partidas', 'alunos', 'itens'] as const).map(async (t) => (await s.db.selectFrom(t).select('usuario_id').where('usuario_id', '=', id).execute()).length))
    expect(Math.min(...await contar())).toBeGreaterThan(0)
    for (const senha of ['errada-errada', undefined]) expect((await apagar(cookie, senha)).status).toBe(400)
    expect((await usuario(email))[0]!.apagadaEm).toBeNull()
    expect((await apagar(cookie, SENHA)).status).toBe(200)
    expect(await contar()).toEqual([0, 0, 0])
    expect(await usuario(email)).toEqual([{ id, apagadaEm: expect.any(Date), apagadaPor: id }])
    expect(await registros(id)).toEqual([{ acao: 'conta apagada', feito_por: id }])
    // Não dá mais para entrar, nem pedindo senha nova.
    expect((await eu(cookie)).conta).toBeNull()
    expect((await entrar(email, SENHA, '10.5.0.9')).status).toBe(401)
    const cartas = s.cartas.length
    await s.pedir('/api/auth/request-password-reset', { metodo: 'POST', corpo: { email }, ip: '10.5.0.2' })
    expect(s.cartas).toHaveLength(cartas)
    // O caminho da biblioteca, que apagaria a linha, está fechado.
    expect((await s.pedir('/api/auth/delete-user', { metodo: 'POST', cookie, corpo: { password: SENHA } })).ok).toBe(false)
  })

  it('quem volta com o mesmo e-mail reativa a conta, do zero e com a senha nova', async () => {
    const { cookie, email, id } = await criarConta(s)
    await s.pedir('/api/partida', { metodo: 'PUT', cookie, corpo: { conta: id, ...envio(0, salvo(jogada())) } })
    await apagar(cookie, SENHA)
    expect((await cadastrar(email, 'curta')).status).toBe(400)
    expect((await usuario(email))[0]!.apagadaEm).not.toBeNull()
    const r = await cadastrar(email.toUpperCase())
    expect(r.status).toBe(200)
    expect((await eu(cookieDe(r))).conta).toMatchObject({ id, nome: 'Dandara', confirmado: false, senha: true })
    expect(await usuario(email)).toEqual([{ id, apagadaEm: null, apagadaPor: null }])
    expect(await (await s.pedir('/api/partida/abrir', { metodo: 'POST', cookie: cookieDe(r), corpo: { conta: id } })).json()).toMatchObject({ recomeco: 1, estado: null })
    expect((await registros(id)).map((x) => x.acao)).toEqual(['conta apagada', 'conta reativada'])
    expect((await entrar(email, SENHA, '10.5.0.3')).status).toBe(401)
    expect((await entrar(email, 'senha-nova-boa', '10.5.0.3')).status).toBe(200)
    expect((await cadastrar(email)).status).toBe(422)
  })

  it('depois de 6 meses, some quem era a pessoa, e o e-mail serve para uma conta nova', async () => {
    const nova = async () => { const c = await criarConta(s); await apagar(c.cookie, SENHA); return c }
    const [velha, recente, ativa] = [await nova(), await nova(), await criarConta(s)]
    const voltar = (id: string, tempo: string) => sql`update usuarios set "apagadaEm" = now() - ${tempo}::interval where id = ${id}`.execute(s.db)
    await voltar(velha.id, '6 months 1 day')
    await voltar(recente.id, '5 months 25 days')
    expect(await esquecerPessoas(s.db)).toBe(1)
    expect(await esquecerPessoas(s.db)).toBe(0)
    expect(await usuario(velha.email)).toEqual([])
    const { rows: [resto] } = await sql<{ name: string; email: string }>`select name, email from usuarios where id = ${velha.id}`.execute(s.db)
    expect(resto).toEqual({ name: 'Conta apagada', email: `apagada-${velha.id.toLowerCase()}@apagada.invalid` })
    expect(await s.db.selectFrom('registros').select(['acao', 'ip']).where('usuario_id', '=', velha.id).execute()).toEqual([{ acao: 'conta apagada', ip: '' }])
    // Ninguém pega a conta vazia pelo endereço inventado.
    expect((await cadastrar(resto!.email)).status).toBe(422)
    expect((await usuario(recente.email))[0]!.id).toBe(recente.id)
    expect((await eu(ativa.cookie)).conta).toMatchObject({ email: ativa.email })
    const r = await cadastrar(velha.email)
    expect(r.status).toBe(200)
    expect((await eu(cookieDe(r))).conta!.id).not.toBe(velha.id)
  })

  it('um e-mail é uma conta só, com Google ou com senha', async () => {
    const g = await entrarComGoogle(s, 'moema@exemplo.com')
    if (!('cookie' in g)) throw new Error(g.erro)
    expect((await eu(g.cookie)).conta).toMatchObject({ nome: 'Moema', confirmado: true, senha: false })
    for (const e of ['moema@exemplo.com', 'MOEMA@exemplo.com']) expect((await cadastrar(e)).status).toBe(422)
    expect(await usuario('moema@exemplo.com')).toHaveLength(1)
    // Conta com senha e e-mail não confirmado: o Google não entra nela, porque quem criou pode não ser o dono.
    const { email } = await criarConta(s)
    expect(await entrarComGoogle(s, email)).toEqual({ erro: 'account_not_linked' })
    await sql`update usuarios set "emailVerified" = true where email = ${email}`.execute(s.db)
    const ligada = await entrarComGoogle(s, email)
    expect((await eu((ligada as { cookie: string }).cookie)).conta).toMatchObject({ email, senha: true })
    expect(await usuario(email)).toHaveLength(1)
    expect(await entrarComGoogle(s, 'sem-prova@exemplo.com', { confirmado: false })).toBeDefined()
  })

  it('conta do Google: apaga sem senha só quem entrou há pouco, e volta pelo Google ou por senha', async () => {
    const email = 'bira@exemplo.com'
    const um = await entrarComGoogle(s, email) as { cookie: string }
    const { id } = (await usuario(email))[0]!
    await sql`update sessoes set "createdAt" = now() - interval '3 days' where "userId" = ${id}`.execute(s.db)
    expect((await apagar(um.cookie)).status).toBe(403)
    await sql`update sessoes set "createdAt" = now() where "userId" = ${id}`.execute(s.db)
    expect((await apagar(um.cookie)).status).toBe(200)
    const dois = await entrarComGoogle(s, email) as { cookie: string }
    expect((await eu(dois.cookie)).conta).toMatchObject({ id, confirmado: true, senha: false })
    expect((await usuario(email))[0]!.apagadaEm).toBeNull()
    await apagar(dois.cookie)
    expect((await cadastrar(email)).status).toBe(200)
    expect((await registros(id)).map((x) => x.acao)).toEqual(['conta apagada', 'conta reativada', 'conta apagada', 'conta reativada'])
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
