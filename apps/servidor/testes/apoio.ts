import { concluirBatalha, criarSorte, gerarItem, iniciarExpedicao, novoJogo, seguir, type EstadoJogo } from '@boitata/combate'
import { sql } from 'kysely'
import { criarApp } from '../src/app.ts'
import { abrirBanco, atualizarBanco, type Banco } from '../src/banco.ts'
import type { Config } from '../src/config.ts'
import { atualizarContas, criarContas } from '../src/contas.ts'
import type { Carta } from '../src/email.ts'
import type { Salvo } from '../src/partidas.ts'

export const ENDERECO = 'http://jogo.test'

export interface Servidor { db: Banco; cartas: Carta[]; config: Config; pedir: (caminho: string, p?: Pedido) => Promise<Response> }
interface Pedido { metodo?: string; corpo?: unknown; cookie?: string; cabecalhos?: Record<string, string>; ip?: string }

/** Um servidor inteiro, com banco novo na memória. BANCO_DE_TESTE usa um PostgreSQL de verdade, que é esvaziado. */
export async function montarServidor(extra: Partial<Config> = {}): Promise<Servidor> {
  const config: Config = { porta: 0, endereco: ENDERECO, segredo: 'segredo-de-teste-com-mais-de-32-letras', intermediarios: 0, producao: false, ...extra }
  const db = await abrirBanco(process.env.BANCO_DE_TESTE)
  if (process.env.BANCO_DE_TESTE) for (const q of ['drop schema public cascade', 'create schema public']) await sql.raw(q).execute(db)
  const cartas: Carta[] = []
  await atualizarContas(config, db)
  await atualizarBanco(db)
  const app = criarApp(config, db, criarContas(config, db, async (c) => { cartas.push(c) }), true)
  return {
    db, cartas, config,
    pedir: async (caminho, { metodo = 'GET', corpo, cookie, cabecalhos, ip = '10.0.0.1' } = {}) => app.request(ENDERECO + caminho, {
      method: metodo, redirect: 'manual',
      headers: { ...(metodo !== 'GET' && { origin: ENDERECO }), ...(corpo !== undefined && { 'content-type': 'application/json' }), ...(cookie && { cookie }), ...cabecalhos },
      ...(corpo !== undefined && { body: JSON.stringify(corpo) }),
    }, { incoming: { socket: { remoteAddress: ip, remotePort: 1, remoteFamily: 'IPv4' } } }),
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
export const envio = (revisao: number, estado: Salvo | null, extra: object = {}) => ({ revisao, envio: `envio-${String(++numero).padStart(6, '0')}`, versao: 7, ha: 0, estado, ...extra })
