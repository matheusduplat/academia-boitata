import { concluirBatalha, criarSorte, gerarItem, iniciarExpedicao, novoJogo, seguir, type EstadoJogo } from '@boitata/combate'
import { sql } from 'kysely'
import { abrirBanco, type Banco } from '../src/comum/banco.ts'
import { BANCO } from '../src/comum/comum.module.ts'
import type { Config } from '../src/comum/config.ts'
import type { Carta } from '../src/comum/email.ts'
import { criarServidor } from '../src/criar.ts'
import type { Salvo } from '../src/partidas/gravacao.ts'

export const ENDERECO = 'http://jogo.test'

export interface Servidor { db: Banco; cartas: Carta[]; config: Config; pedir: (caminho: string, p?: Pedido) => Promise<Response>; fechar: () => Promise<void> }
interface Pedido { metodo?: string; corpo?: unknown; bruto?: Uint8Array; cookie?: string; cabecalhos?: Record<string, string>; ip?: string }

/** Um servidor inteiro, com banco novo na memória. BANCO_DE_TESTE usa um PostgreSQL de verdade, que é esvaziado. */
export async function montarServidor(extra: Partial<Config> = {}): Promise<Servidor> {
  const config: Config = { porta: 0, endereco: ENDERECO, segredo: 'segredo-de-teste-com-mais-de-32-letras', intermediarios: 1, producao: false, banco: process.env.BANCO_DE_TESTE, ...extra }
  if (config.banco) {
    const antes = await abrirBanco(config.banco)
    for (const q of ['drop schema public cascade', 'create schema public']) await sql.raw(q).execute(antes)
    await antes.destroy()
  }
  const cartas: Carta[] = []
  const app = await criarServidor(config, async (c) => { cartas.push(c) })
  await app.listen(0, '127.0.0.1')
  const { port } = app.getHttpServer().address() as { port: number }
  return {
    db: app.get<Banco>(BANCO), cartas, config, fechar: () => app.close(),
    pedir: async (caminho, { metodo = 'GET', corpo, bruto, cookie, cabecalhos, ip = '10.0.0.1' } = {}) => fetch(`http://127.0.0.1:${port}${caminho}`, {
      method: metodo, redirect: 'manual',
      // O teste faz o papel do intermediário, que diz de onde veio cada pedido.
      headers: { 'x-forwarded-for': ip, ...(metodo !== 'GET' && { origin: ENDERECO }), ...(corpo !== undefined && { 'content-type': 'application/json' }), ...(cookie && { cookie }), ...cabecalhos },
      ...(corpo !== undefined && { body: JSON.stringify(corpo) }), ...(bruto && { body: new Uint8Array(bruto) }),
    }),
  }
}

export const cookieDe = (r: Response) => r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
export const SENHA = 'uma-senha-boa'
let vez = 0
/** Cria uma conta nova e devolve o cookie dela. */
export async function criarConta(s: Servidor, email = `gente${++vez}@exemplo.com`, nome = 'Iara') {
  const r = await s.pedir('/api/auth/sign-up/email', { metodo: 'POST', corpo: { name: nome, email, password: SENHA }, ip: `10.1.0.${++vez}` })
  if (!r.ok) throw new Error(await r.text())
  return { cookie: cookieDe(r), email, id: ((await r.json()) as { user: { id: string } }).user.id }
}

/** Partida jogada de verdade, com itens na mochila e em uso. */
export function jogada(lutas = 12, semente = 5): EstadoJogo {
  let e = novoJogo(semente, Date.now() - 60_000)
  for (let i = 0; i < lutas; i++) e = seguir(concluirBatalha(iniciarExpedicao(e)))
  const sorte = criarSorte(semente)
  const novos = Array.from({ length: 6 }, (_, i) => gerarItem(`achado-${i}`, 3, sorte))
  const [dono, ...outros] = e.alunos
  return { ...e, ouro: e.ouro + 100, itens: [...e.itens, ...novos.slice(1)], alunos: [{ ...dono!, equipamentos: { ...dono!.equipamentos, [novos[0]!.tipo]: novos[0] } }, ...outros] }
}
export const salvo = (jogo: EstadoJogo): Salvo => ({ jogo, andarEscolhido: null, guia: true })
let numero = 0
export const envio = (revisao: number, estado: Salvo, extra: object = {}) => ({ revisao, envio: `envio-${String(++numero).padStart(6, '0')}`, versao: 7, ha: 0, recomeco: 0, estado, ...extra })

/** Entra pelo Google de ponta a ponta, com as respostas dele imitadas. Devolve o cookie, ou o erro com que voltou. */
export async function entrarComGoogle(s: Servidor, email: string, { nome = 'Moema Souza', confirmado = true, sub = email } = {}): Promise<{ cookie: string } | { erro: string }> {
  const ip = `10.8.0.${++vez}`
  const ida = await s.pedir('/api/auth/sign-in/social', { metodo: 'POST', corpo: { provider: 'google', callbackURL: '/', errorCallbackURL: '/' }, ip })
  const estado = new URL(((await ida.json()) as { url: string }).url).searchParams.get('state')!
  const parte = (x: object) => Buffer.from(JSON.stringify(x)).toString('base64url')
  const agora = Math.floor(Date.now() / 1000)
  const id_token = `${parte({ alg: 'RS256', typ: 'JWT', kid: 'x' })}.${parte({ iss: 'https://accounts.google.com', aud: 'id-de-teste', sub, email, email_verified: confirmado, name: nome, iat: agora, exp: agora + 3600 })}.x`
  const real = globalThis.fetch
  globalThis.fetch = async (a, b) => (String(a instanceof Request ? a.url : a).startsWith('https://oauth2.googleapis.com/token') ? Response.json({ access_token: 'x', id_token, token_type: 'Bearer', expires_in: 3600 }) : real(a, b))
  try {
    const volta = await s.pedir(`/api/auth/callback/google?code=x&state=${encodeURIComponent(estado)}`, { cookie: cookieDe(ida), ip })
    const erro = new URL(volta.headers.get('location') ?? '/', ENDERECO).searchParams.get('error')
    return erro ? { erro } : { cookie: cookieDe(volta) }
  } finally { globalThis.fetch = real }
}
