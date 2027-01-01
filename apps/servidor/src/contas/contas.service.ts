import { Inject, Injectable } from '@nestjs/common'
import { fromNodeHeaders } from 'better-auth/node'
import type { Request as Pedido, Response as Resposta } from 'express'
import type { Banco } from '../comum/banco.ts'
import { BANCO, CONFIG, CORREIO } from '../comum/comum.module.ts'
import type { Config } from '../comum/config.ts'
import type { Enviar } from '../comum/email.ts'
import { CABECALHO_IP, criarContas, temSenha, type Contas } from './login.ts'

export type Pessoa = NonNullable<Awaited<ReturnType<Contas['api']['getSession']>>>['user']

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
    return response?.user ?? null
  }

  async resumo(p: Pessoa | null) {
    return {
      contas: true, google: !!this.config.google, email: !!this.enviar,
      conta: p && { id: p.id, nome: p.name, email: p.email, confirmado: p.emailVerified, senha: await temSenha(this.db, p.id) },
    }
  }

  private ipDe(pedido: Pedido) {
    const { intermediarios } = this.config
    // Cada intermediário soma ao fim da lista quem falou com ele; o que vier antes, quem acessa pode inventar.
    return (intermediarios && String(pedido.headers['x-forwarded-for'] ?? '').split(',').at(-intermediarios)?.trim()) || pedido.socket.remoteAddress || ''
  }

  /** Entrar, sair, criar conta e o resto do login são da biblioteca. */
  async responder(pedido: Pedido, resposta: Resposta) {
    const headers = fromNodeHeaders(pedido.headers)
    headers.set(CABECALHO_IP, this.ipDe(pedido))
    const corpo = Buffer.isBuffer(pedido.body) && pedido.body.length ? new Uint8Array(pedido.body) : undefined
    const r = await this.contas.handler(new Request(this.config.endereco + pedido.originalUrl, { method: pedido.method, headers, body: corpo }))
    resposta.status(r.status)
    r.headers.forEach((v, k) => { if (k !== 'set-cookie') resposta.setHeader(k, v) })
    for (const cookie of r.headers.getSetCookie()) resposta.append('Set-Cookie', cookie)
    resposta.send(Buffer.from(await r.arrayBuffer()))
  }
}
