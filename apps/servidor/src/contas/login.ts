import { betterAuth } from 'better-auth'
import { getMigrations } from 'better-auth/db/migration'
import { sql } from 'kysely'
import type { Banco } from '../comum/banco.ts'
import { contaApagada, estaApagada, reativarConta } from './registros.ts'
import type { Config } from '../comum/config.ts'
import type { Enviar } from '../comum/email.ts'

export const NOME_MAXIMO = 16
/** O servidor escreve aqui o IP de quem acessa, e ignora o que vier de fora com este nome. */
export const CABECALHO_IP = 'x-ip-conferido'
const DIA = 86_400
/** O nome como a pessoa escreveu, sem letras invisíveis e no tamanho que cabe no jogo. */
export const apelido = (nome: unknown) => [...String(nome ?? '').normalize('NFC').replace(/\s+/g, ' ').replace(/[\p{C}\u115f\u1160\u3164\uffa0]/gu, '').trim()].slice(0, NOME_MAXIMO).join('').trim() || 'Aprendiz'

/** Quem espera a resposta não precisa esperar a carta sair, e a demora não conta se o e-mail existe. */
const semEsperar = (p: Promise<void>) => { p.catch((e: unknown) => console.error('Não deu para enviar o e-mail:', e instanceof Error ? e.message : e)) }

const opcoes = (config: Config, db: Banco, enviar: Enviar | null) => ({
  appName: 'Academia Boitatá',
  baseURL: config.endereco,
  basePath: '/api/auth',
  secret: config.segredo,
  database: { db, type: 'postgres' as const },
  telemetry: { enabled: false },
  user: {
    modelName: 'usuarios',
    // A conta apagada continua na tabela, marcada: um e-mail é sempre uma conta só.
    additionalFields: { apagadaEm: { type: 'date' as const, required: false, input: false }, apagadaPor: { type: 'string' as const, required: false, input: false, returned: false }, ultimoLogin: { type: 'date' as const, required: false, input: false } },
  },
  // Fica dentro da conta até passar 30 dias sem jogar; cada dia de jogo renova.
  session: { modelName: 'sessoes', expiresIn: 30 * DIA, updateAge: DIA },
  account: { modelName: 'acessos' },
  verification: { modelName: 'verificacoes' },
  emailAndPassword: {
    enabled: true, minPasswordLength: 8, maxPasswordLength: 128, revokeSessionsOnPasswordReset: true,
    ...(enviar && {
      sendResetPassword: async ({ user, token }: { user: { email: string; name: string }; token: string }) => {
        // Conta apagada só volta por um cadastro novo.
        if (await contaApagada(db, user.email)) return
        semEsperar(enviar({
        para: user.email, assunto: 'Trocar a senha da Academia Boitatá',
        texto: `Olá, ${user.name}!\n\nPara escolher uma senha nova, abra:\n${config.endereco}/?senha=${encodeURIComponent(token)}\n\nO endereço vale por 1 hora. Se não foi você que pediu, ignore este e-mail: sua senha continua a mesma.`,
        }))
      },
    }),
  },
  ...(enviar && {
    emailVerification: {
      sendOnSignUp: true,
      sendVerificationEmail: async ({ user, url }: { user: { email: string; name: string }; url: string }) => semEsperar(enviar({
        para: user.email, assunto: 'Confirme seu e-mail na Academia Boitatá',
        texto: `Olá, ${user.name}!\n\nPara confirmar que este e-mail é seu, abra:\n${url}\n\nSe não foi você que criou a conta, ignore este e-mail.`,
      })),
    },
  }),
  ...(config.google && { socialProviders: { google: { clientId: config.google.id, clientSecret: config.google.segredo, prompt: 'select_account' as const } } }),
  // No banco, para valer também depois de reiniciar e com mais de um servidor.
  rateLimit: {
    enabled: true, storage: 'database' as const, modelName: 'limites', window: 60, max: 100,
    customRules: { '/sign-in/email': { window: 60, max: 8 }, '/sign-up/email': { window: 3600, max: 10 }, '/request-password-reset': { window: 3600, max: 5 }, '/send-verification-email': { window: 3600, max: 5 } },
  },
  advanced: { cookiePrefix: 'boitata', ipAddress: { ipAddressHeaders: [CABECALHO_IP] } },
  databaseHooks: {
    session: {
      create: {
        // Conta apagada só volta por cadastro novo ou pelo Google, que já confirmou o e-mail.
        before: async (s: { userId: string; ipAddress?: string | null }, c: { path?: string } | null) => {
          if (!await estaApagada(db, s.userId)) return
          if (!c?.path?.startsWith('/callback/')) return false
          await reativarConta(db, s.userId, s.ipAddress ?? '')
        },
        // Com o login salvo, a pessoa só entra de novo de vez em quando. A última vez que jogou está em `partidas.salva_em`.
        after: async (s: { userId: string }) => { await sql`update usuarios set "ultimoLogin" = now() where id = ${s.userId}`.execute(db) },
      },
    },
    user: {
      create: {
        // O Google manda o nome inteiro; no jogo fica o primeiro.
        before: async (u: Record<string, unknown>, c: { path?: string } | null) => ({ data: { ...u, name: apelido(c?.path === '/sign-up/email' ? u.name : String(u.name ?? '').trim().split(/\s+/)[0]) } }),
      },
    },
  },
})

export function criarContas(config: Config, db: Banco, enviar: Enviar | null) {
  return betterAuth(opcoes(config, db, enviar))
}
/** Quem entrou pelo Google não tem senha para digitar. */
export async function temSenha(db: Banco, usuario: string) {
  const r = await sql<{ n: number }>`select 1 as n from acessos where "userId" = ${usuario} and "providerId" = 'credential'`.execute(db)
  return r.rows.length > 0
}

export type Contas = ReturnType<typeof criarContas>

/** Cria e atualiza as tabelas de contas. */
export async function atualizarContas(config: Config, db: Banco) {
  const { runMigrations } = await getMigrations(opcoes(config, db, null))
  await runMigrations()
}
