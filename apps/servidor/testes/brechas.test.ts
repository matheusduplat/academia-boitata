import { gzipSync } from 'node:zlib'
import { sql } from 'kysely'
import { afterAll, beforeAll, expect, it } from 'vitest'
import { cookieDe, criarConta, entrarComGoogle, envio, jogada, montarServidor, salvo, SENHA, type Servidor } from './apoio.ts'

let s: Servidor
beforeAll(async () => { s = await montarServidor({ google: { id: 'id-de-teste', segredo: 'x' } }) }, 60_000)
afterAll(() => s.fechar())

const post = (caminho: string, corpo: object, mais: object = {}) => s.pedir(caminho, { metodo: 'POST', corpo, ...mais })
const conta = async (cookie: string) => ((await (await s.pedir('/api/eu', { cookie })).json()) as { conta: { id: string; nome: string; confirmado: boolean } | null }).conta
const cadastrar = (email: string, password = 'senha-nova-boa') => post('/api/auth/sign-up/email', { name: 'Dandara', email, password }, { ip: `10.6.0.${Math.floor(Math.random() * 250)}` })

it('sem conta, o servidor recusa antes de ler o pedido', async () => {
  expect((await s.pedir('/api/partida', { metodo: 'PUT', corpo: { x: 'a'.repeat(16 * 1024 * 1024) } }).catch(() => ({ status: 401 }))).status).toBe(401)
})

it('não descomprime pedidos', async () => {
  const { cookie } = await criarConta(s)
  const r = await s.pedir('/api/partida', { metodo: 'PUT', cookie, bruto: gzipSync(JSON.stringify({ x: 'a'.repeat(1_000_000) })), cabecalhos: { 'content-type': 'application/json', 'content-encoding': 'gzip' } })
  expect(r.status).toBe(415)
})

it('segura uma conta que não para de mandar', async () => {
  const { cookie, id } = await criarConta(s)
  const r = await Promise.all(Array.from({ length: 100 }, () => post('/api/partida/abrir', { conta: id }, { cookie })))
  expect(r.filter((x) => x.status === 429).length).toBe(10)
})

it('as rotas da biblioteca que o jogo não usa estão fechadas', async () => {
  const { cookie } = await criarConta(s)
  for (const rota of ['update-user', 'unlink-account', 'delete-user', 'change-email', 'set-password', 'change-password', 'link-social', 'revoke-sessions', 'update-session', 'sign-up/email/', 'SIGN-UP/email', '../eu']) expect((await post(`/api/auth/${rota}`, { name: '<b>', providerId: 'credential' }, { cookie })).status, rota).toBe(404)
  for (const rota of ['list-sessions', 'list-accounts', 'get-session', 'delete-user/callback']) expect((await s.pedir(`/api/auth/${rota}`, { cookie })).status, rota).toBe(404)
  expect((await conta(cookie))!.nome).toBe('Iara')
})

it('sem dizer de que site vem, nada é mudado', async () => {
  const { cookie, id } = await criarConta(s)
  for (const origin of ['', 'null']) expect((await post('/api/partida/zerar', { conta: id }, { cookie, cabecalhos: { origin } })).status).toBe(403)
})

it('entrar e apagar ao mesmo tempo não deixa porta aberta nem revive a conta', async () => {
  for (let i = 0; i < 4; i++) {
    const { cookie, email, id } = await criarConta(s)
    const entradas = Array.from({ length: 4 }, (_, n) => post('/api/auth/sign-in/email', { email, password: SENHA }, { ip: `10.7.${i}.${n}` }))
    const [apagou, ...r] = await Promise.all([post('/api/conta/apagar', { senha: SENHA }, { cookie, ip: `10.7.${i}.9` }), ...entradas])
    expect(apagou!.status).toBe(200)
    const cookies = r.filter((x) => x.ok).map(cookieDe)
    for (const c of cookies) expect(await conta(c)).toBeNull()
    expect((await sql`select 1 from usuarios where id = ${id} and "apagadaEm" is not null`.execute(s.db)).rows).toHaveLength(1)
    // Nem depois de o dono voltar pelo Google.
    await entrarComGoogle(s, email)
    for (const c of cookies) expect(await conta(c)).toBeNull()
  }
}, 60_000)

it('apagar e cadastrar várias vezes ao mesmo tempo: uma conta, um acesso, um registro de cada', async () => {
  const { cookie, email, id } = await criarConta(s)
  const apagou = await Promise.all([1, 2, 3].map(() => post('/api/conta/apagar', { senha: SENHA }, { cookie })))
  expect(apagou.some((r) => r.ok)).toBe(true)
  await Promise.all([1, 2, 3, 4].map(() => cadastrar(email)))
  const contar = async (q: ReturnType<typeof sql>) => (await q.execute(s.db)).rows.length
  expect(await contar(sql`select 1 from usuarios where email = ${email}`)).toBe(1)
  expect(await contar(sql`select 1 from acessos where "userId" = ${id}`)).toBe(1)
  expect((await s.db.selectFrom('registros').select('acao').where('usuario_id', '=', id).orderBy('id').execute()).map((r) => r.acao)).toEqual(['conta apagada', 'conta reativada'])
})

it('voltar com o e-mail escrito de outro jeito funciona inteiro', async () => {
  const { cookie, email, id } = await criarConta(s)
  await post('/api/conta/apagar', { senha: SENHA }, { cookie })
  const r = await cadastrar(` ${email.toUpperCase()} `)
  expect(r.status).toBe(200)
  expect((await conta(cookieDe(r)))!.id).toBe(id)
  expect(s.cartas.at(-1)).toMatchObject({ para: email, assunto: expect.stringContaining('Confirme') })
})

it('a confirmação de e-mail de antes de apagar não vale para o cadastro novo', async () => {
  const { cookie, email } = await criarConta(s)
  const abrir = async (carta: { texto: string }) => { const u = new URL(/http\S+/.exec(carta.texto)![0]); return s.pedir(u.pathname + u.search) }
  const velha = s.cartas.at(-1)!
  await post('/api/conta/apagar', { senha: SENHA }, { cookie })
  await new Promise((r) => setTimeout(r, 1100))
  const r = await cadastrar(email)
  expect((await abrir(velha)).headers.get('location')).toBe('/?error=INVALID_TOKEN')
  expect((await conta(cookieDe(r)))!.confirmado).toBe(false)
  await abrir(s.cartas.at(-1)!)
  expect((await conta(cookieDe(r)))!.confirmado).toBe(true)
})

it('partida com dados estranhos é recusada, e nunca vira erro do servidor', async () => {
  const { cookie, id } = await criarConta(s)
  const e = jogada()
  const [item, ...itens] = e.itens
  const mandar = (corpo: object) => s.pedir('/api/partida', { metodo: 'PUT', cookie, corpo: { conta: id, ...corpo } })
  const jogos = [{ nome: 'a\u0000' }, { nome: '\ud800' }, { melhoria: 1.5 }, { melhoria: -1 }, { travado: 'sim' }].map((x) => ({ ...e, itens: [{ ...item!, ...x }, ...itens] }))
  for (const jogo of [...jogos, { ...e, maiorAndar: 1.5 }, { ...e, alunos: e.alunos.map((a) => ({ ...a, nivel: 1.5 })) }]) expect((await mandar(envio(0, salvo(jogo as never)))).status).toBe(422)
  for (const x of [{ versao: 9e15 }, { revisao: 9e15 }, { ha: 1e300 }]) expect((await mandar({ ...envio(0, salvo(e)), ...x })).status).toBe(400)
})
