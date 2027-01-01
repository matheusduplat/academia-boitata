import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { getConnInfo } from '@hono/node-server/conninfo'
import { serveStatic } from '@hono/node-server/serve-static'
import { sql } from 'kysely'
import { Hono, type Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { compress } from 'hono/compress'
import { secureHeaders } from 'hono/secure-headers'
import type { Banco } from './banco.ts'
import type { Config } from './config.ts'
import { CABECALHO_IP, temSenha, type Contas } from './contas.ts'
import { abrirPartida, dadosDe, salvarPartida, type Envio } from './partidas.ts'

import { privacidade } from './privacidade.ts'

const TAMANHO_MAXIMO = 15 * 1024 * 1024
const inteiro = (x: unknown): x is number => Number.isSafeInteger(x) && Number(x) >= 0

/** Null quando o pedido não tem a forma certa. */
function lerEnvio(x: unknown): Envio | null {
  if (typeof x !== 'object' || x === null) return null
  const { revisao, envio, versao, ha, estado, troca } = x as Record<string, unknown>
  if (!inteiro(revisao) || !inteiro(versao) || typeof ha !== 'number' || !Number.isFinite(ha) || typeof envio !== 'string' || !/^[\w-]{8,64}$/.test(envio)) return null
  if (estado === null) return { revisao, envio, versao, ha, estado: null }
  if (typeof estado !== 'object' || estado === undefined) return null
  const { jogo, andarEscolhido, guia } = estado as Record<string, unknown>
  return { revisao, envio, versao, ha, troca: troca === true, estado: { jogo: jogo as never, andarEscolhido: inteiro(andarEscolhido) ? andarEscolhido : null, guia: guia !== false } }
}

export function criarApp(config: Config, db: Banco, contas: Contas, mandaEmail: boolean) {
  const app = new Hono()
  const origem = new URL(config.endereco).origin
  app.use(secureHeaders({
    // O desenho da batalha monta pequenas funções na hora, e por isso precisa do unsafe-eval.
    contentSecurityPolicy: { defaultSrc: ["'self'"], scriptSrc: ["'self'", "'unsafe-eval'"], styleSrc: ["'self'", "'unsafe-inline'"], imgSrc: ["'self'", 'data:', 'blob:'], connectSrc: ["'self'", 'data:', 'blob:'], workerSrc: ["'self'", 'blob:'], fontSrc: ["'self'", 'data:'], objectSrc: ["'none'"], baseUri: ["'self'"], frameAncestors: ["'none'"], formAction: ["'self'"] },
    xFrameOptions: 'DENY', strictTransportSecurity: config.producao ? 'max-age=31536000' : false,
  }))
  app.use(compress())

  app.use('/api/*', async (c, next) => {
    c.header('Cache-Control', 'no-store')
    // Outro site não pode mexer na conta de quem está com o jogo aberto.
    const de = c.req.header('origin')
    if (c.req.method !== 'GET' && de !== undefined && de !== origem) return c.json({ erro: 'origem' }, 403)
    await next()
  })

  app.get('/api/saude', async (c) => { await sql`select 1`.execute(db); return c.json({ ok: true }) })

  /** A conta de quem pede. Repassa a renovação do cookie, para quem joga sempre não cair fora da conta. */
  const sessao = async (c: Context) => {
    const { headers, response } = await contas.api.getSession({ headers: c.req.raw.headers, returnHeaders: true })
    for (const cookie of headers.getSetCookie()) c.header('Set-Cookie', cookie, { append: true })
    return response
  }
  /** Outra aba pode ter entrado com outra conta: o navegador diz de quem é o progresso, e precisa bater. */
  const daConta = (s: Awaited<ReturnType<typeof sessao>>, corpo: unknown) => !!s && (corpo as { conta?: unknown } | null)?.conta === s.user.id
  app.get('/api/eu', async (c) => {
    const s = await sessao(c)
    return c.json({
      contas: true, google: !!config.google, email: mandaEmail,
      conta: s && { id: s.user.id, nome: s.user.name, email: s.user.email, confirmado: s.user.emailVerified, senha: await temSenha(db, s.user.id) },
    })
  })

  app.post('/api/partida/abrir', async (c) => {
    const s = await sessao(c)
    return s && daConta(s, await c.req.json().catch(() => null)) ? c.json(await abrirPartida(db, s.user.id)) : c.json({ erro: 'sessao' }, 401)
  })
  app.get('/api/dados', async (c) => {
    const s = await sessao(c)
    if (!s) return c.json({ erro: 'sessao' }, 401)
    c.header('Content-Disposition', 'attachment; filename="academia-boitata-meus-dados.json"')
    return c.body(JSON.stringify({ conta: { nome: s.user.name, email: s.user.email, criadaEm: s.user.createdAt }, ...(await dadosDe(db, s.user.id)) }, null, 2), 200, { 'Content-Type': 'application/json' })
  })
  app.put('/api/partida', bodyLimit({ maxSize: TAMANHO_MAXIMO, onError: (c) => c.json({ erro: 'tamanho' }, 413) }), async (c) => {
    const s = await sessao(c)
    if (!s) return c.json({ erro: 'sessao' }, 401)
    if (!c.req.header('content-type')?.startsWith('application/json')) return c.json({ erro: 'formato' }, 415)
    const corpo: unknown = await c.req.json().catch(() => null)
    const envio = lerEnvio(corpo)
    if (!envio) return c.json({ erro: 'formato' }, 400)
    if (!daConta(s, corpo)) return c.json({ erro: 'sessao' }, 401)
    const r = await salvarPartida(db, s.user.id, envio)
    return c.json(r, r.tipo === 'salva' ? 200 : r.tipo === 'conflito' ? 409 : 422)
  })

  app.on(['GET', 'POST'], '/api/auth/*', bodyLimit({ maxSize: 64 * 1024 }), (c) => {
    const ligacao = getConnInfo(c).remote.address ?? ''
    // Cada intermediário soma ao fim da lista quem falou com ele; o que vier antes, quem acessa pode inventar.
    const ip = (config.intermediarios && c.req.header('x-forwarded-for')?.split(',').at(-config.intermediarios)?.trim()) || ligacao
    const pedido = new Request(c.req.raw)
    pedido.headers.set(CABECALHO_IP, ip)
    return contas.handler(pedido)
  })
  app.all('/api/*', (c) => c.json({ erro: 'nada aqui' }, 404))

  app.get('/privacidade', (c) => c.html(privacidade(config.contato)))

  if (config.telas) {
    const pagina = join(config.telas, 'index.html')
    if (!existsSync(pagina)) throw new Error('Falta gerar o jogo: rode npm run build.')
    // A marca diz ao jogo que aqui existem contas. Sem ela, ele pede só um nome e guarda tudo no navegador.
    const inicio = readFileSync(pagina, 'utf8').replace('<head>', '<head><meta name="contas" content="1">')
    for (const c of ['/', '/index.html']) app.get(c, (x) => { x.header('Cache-Control', 'no-cache'); return x.html(inicio) })
    app.use(async (c, next) => (/\/\./.test(c.req.path) ? c.notFound() : next()))
    app.use(serveStatic({
      root: config.telas,
      // Os arquivos mudam de nome a cada versão; só a página inicial precisa ser conferida sempre.
      onFound: (caminho, c) => c.header('Cache-Control', /[\\/]assets[\\/]/.test(caminho) ? 'public, max-age=31536000, immutable' : 'no-cache'),
    }))
  }
  app.onError((e, c) => {
    console.error(`${c.req.method} ${c.req.path}:`, e)
    return c.json({ erro: 'servidor' }, 500)
  })
  return app
}
