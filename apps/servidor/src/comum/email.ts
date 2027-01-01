import nodemailer from 'nodemailer'
import type { Config } from './config.ts'

export interface Carta { para: string; assunto: string; texto: string }
export type Enviar = (c: Carta) => Promise<void>

/** Sem e-mail configurado, devolve null em produção; no computador de quem desenvolve, a carta aparece no terminal. */
export function criarCorreio({ email, producao }: Config): Enviar | null {
  if (!email) return producao ? null : async (c) => console.log(`\n[e-mail para ${c.para}] ${c.assunto}\n${c.texto}\n`)
  const correio = nodemailer.createTransport({
    host: email.servidor, port: email.porta, auth: { user: email.usuario, pass: email.senha },
    // Na 465 a ligação já nasce protegida; nas outras, a proteção entra antes da senha, ou nada é enviado.
    secure: email.porta === 465, requireTLS: true,
  })
  return async ({ para, assunto, texto }) => { await correio.sendMail({ from: email.de, to: para, subject: assunto, text: texto }) }
}
