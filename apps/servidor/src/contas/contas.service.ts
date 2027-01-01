import { Inject, Injectable, NotFoundException } from '@nestjs/common'
import { fromNodeHeaders } from 'better-auth/node'
import type { Request as Pedido, Response as Resposta } from 'express'
import type { Banco } from '../comum/banco.ts'
import { BANCO, CONFIG, CORREIO } from '../comum/comum.module.ts'
import type { Config } from '../comum/config.ts'
import type { Enviar } from '../comum/email.ts'
import { ipDe } from '../comum/ip.ts'
import { apelido, CABECALHO_IP, criarContas, temSenha, type Contas } from './login.ts'
import { apagarConta, contaApagada, estaApagada, reativadaDepoisDe, reativarConta } from './registros.ts'

type Usuario = NonNullable<Awaited<ReturnType<Contas['api']['getSession']>>>['user']
export type Pessoa = Usuario & { entrouEm: Date }
/** Quem não tem senha prova que é a própria pessoa entrando de novo antes de apagar a conta. */
const ENTROU_HA_POUCO = 24 * 3600_000
/** O resto do que a biblioteca oferece fica fechado: trocar nome sem conferir, soltar a senha da conta e outros. */
const ROTAS = new Set(['sign-in/email', 'sign-in/social', 'sign-up/email', 'sign-out', 'callback/google', 'request-password-reset', 'reset-password', 'send-verification-email', 'verify-email', 'error'].map((r) => `/api/auth/${r}`))
const SENHA = { minima: 8, maxima: 128 }

@Injectable()
export class ContasService {
  private readonly contas: Contas
  constructor(@Inject(CONFIG) private readonly config: Config, @Inject(BANCO) private readonly db: Banco, @Inject(CORREIO) private readonly enviar: Enviar | null) {
    this.contas = criarContas(config, db, enviar)
  }

  /** A conta de quem pede. Repassa a renovação do cookie, para quem joga sempre não cair fora da conta. */
  async quem(pedido: Pedido, resposta: Resposta): Promise<Pessoa | null> {
    const { headers, response } = await this.contas.api.getSession({ headers: fromNodeHeaders(pedido.headers), returnHeaders: true })
    for (const cookie of headers.getSetCookie()) resposta.append('Set-Cookie', cookie)
    return response && !response.user.apagadaEm ? { ...response.user, entrouEm: response.session.createdAt } : null
  }

  apagada(id: string) { return estaApagada(this.db, id) }

  async resumo(p: Pessoa | null) {
    return {
      contas: true, google: !!this.config.google, email: !!this.enviar,
      conta: p && { id: p.id, nome: p.name, email: p.email, confirmado: p.emailVerified, senha: await temSenha(this.db, p.id) },
    }
  }

  private async confirmacaoVelha(pedido: Pedido) {
    try {
      // Só para ler a data: quem confere a assinatura é a biblioteca.
      const { email, iat } = JSON.parse(Buffer.from(String(pedido.query.token).split('.')[1]!, 'base64url').toString()) as { email: string; iat: number }
      return await reativadaDepoisDe(this.db, email, iat)
    } catch { return false }
  }

  private entrar(email: string, password: string, ip: string) {
    return this.contas.handler(new Request(`${this.config.endereco}/api/auth/sign-in/email`, {
      method: 'POST', body: JSON.stringify({ email, password }), headers: { 'content-type': 'application/json', origin: this.config.endereco, [CABECALHO_IP]: ip },
    }))
  }

  /** Cadastro com o e-mail de uma conta apagada: ela volta, com a senha nova e sem progresso. Null se não for o caso. */
  private async voltar(corpo: Uint8Array, ip: string): Promise<Response | null> {
    let dados: { name?: unknown; email?: unknown; password?: unknown }
    try { dados = JSON.parse(new TextDecoder().decode(corpo)) as typeof dados } catch { return null }
    const { name, email: digitado, password } = dados ?? {}
    if (typeof name !== 'string' || typeof digitado !== 'string' || typeof password !== 'string') return null
    const email = digitado.trim().toLowerCase()
    const id = await contaApagada(this.db, email)
    if (!id) return null
    if (password.length < SENHA.minima || password.length > SENHA.maxima) return Response.json({ code: password.length < SENHA.minima ? 'PASSWORD_TOO_SHORT' : 'PASSWORD_TOO_LONG' }, { status: 400 })
    const { password: senhas } = await this.contas.$context
    const senha = await senhas.hash(password)
    if (!await reativarConta(this.db, id, ip, { nome: apelido(name), senha })) return null
    if (this.enviar) await this.contas.api.sendVerificationEmail({ body: { email, callbackURL: '/' } }).catch((e: unknown) => console.error('Não deu para enviar a confirmação:', e))
    return this.entrar(email, password, ip)
  }

  /** Null quando apagou; senão, o código do que faltou. */
  async apagar(p: Pessoa, pedido: Pedido, senha: unknown): Promise<{ status: number; code: string } | null> {
    const ip = ipDe(pedido, this.config.intermediarios)
    if (await temSenha(this.db, p.id)) {
      // Pelo mesmo caminho do login, para valer o mesmo limite de tentativas.
      const r = await this.entrar(p.email, typeof senha === 'string' ? senha : '', ip)
      if (!r.ok) return { status: r.status === 429 ? 429 : 400, code: 'INVALID_PASSWORD' }
    } else if (Date.now() - new Date(p.entrouEm).getTime() > ENTROU_HA_POUCO) return { status: 403, code: 'SESSION_NOT_FRESH' }
    await apagarConta(this.db, p.id, { id: p.id, ip })
    return null
  }

  /** Entrar, sair, criar conta e o resto do login são da biblioteca. */
  async responder(pedido: Pedido, resposta: Resposta) {
    const headers = fromNodeHeaders(pedido.headers)
    if (!ROTAS.has(pedido.path)) throw new NotFoundException()
    if (pedido.path === '/api/auth/verify-email' && await this.confirmacaoVelha(pedido)) return resposta.redirect('/?error=INVALID_TOKEN')
    const ip = ipDe(pedido, this.config.intermediarios)
    headers.set(CABECALHO_IP, ip)
    const corpo = Buffer.isBuffer(pedido.body) && pedido.body.length ? new Uint8Array(pedido.body) : undefined
    const voltou = pedido.path === '/api/auth/sign-up/email' && corpo ? await this.voltar(corpo, ip) : null
    const r = voltou ?? await this.contas.handler(new Request(this.config.endereco + pedido.originalUrl, { method: pedido.method, headers, body: corpo }))
    resposta.status(r.status)
    r.headers.forEach((v, k) => { if (k !== 'set-cookie') resposta.setHeader(k, v) })
    for (const cookie of r.headers.getSetCookie()) resposta.append('Set-Cookie', cookie)
    resposta.send(Buffer.from(await r.arrayBuffer()))
  }
}
