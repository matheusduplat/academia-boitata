import { Kysely, PGliteDialect, PostgresDialect, sql, type Generated } from 'kysely'
import pg from 'pg'

/** Lido já aberto; gravado sempre como texto, porque o driver trata listas como outra coisa. */
type Json = unknown
interface Partidas {
  usuario_id: string; revisao: number; envio: string; versao: number
  /** A revisão de quando o jogo foi aberto pela última vez: quem se baseia em uma anterior já não é o aparelho da vez. */
  aberta: Generated<number>
  ouro: number; maior_andar: number; runas: Json; grupo: Json; resto: Json
  ultima_vez: Date; criada_em: Generated<Date>; salva_em: Date
  suspeitas: number; motivo: string | null
}
export interface LinhaAluno { usuario_id: string; id: string; ordem: number; nome: string; materia: string; traco: string; nivel: number; xp: number; mestre: boolean; heroi: string | null; runas: Json; talento: Json }
export interface LinhaItem { usuario_id: string; id: string; ordem: number; aluno_id: string | null; nome: string; tipo: string; raridade: string; nivel: number; bonus: Json; melhoria: number | null; original: Json; travado: boolean | null }
interface Copias { id: Generated<string>; usuario_id: string; revisao: number; partida: Json; guardada_em: Generated<Date> }
interface Registros { id: Generated<string>; usuario_id: string; acao: string; feito_por: string; ip: string; detalhes: Json; feito_em: Generated<Date> }
export interface Tabelas { registros: Registros; partidas: Partidas; alunos: LinhaAluno; itens: LinhaItem; copias: Copias; migracoes: { numero: number } }
export type Banco = Kysely<Tabelas>

/** Com endereço, o PostgreSQL de verdade; sem, um que roda aqui dentro, na pasta dada ou só na memória. */
export async function abrirBanco(endereco?: string, pasta?: string): Promise<Banco> {
  // Só onde é usado: na hospedagem ele nem é instalado.
  if (!endereco) {
    const { PGlite } = await import('@electric-sql/pglite')
    return new Kysely<Tabelas>({ dialect: new PGliteDialect({ pglite: await PGlite.create(pasta) }) })
  }
  const pool = new pg.Pool({ connectionString: endereco, max: 10 })
  // Sem isto, o banco reiniciar derrubaria o servidor. A próxima consulta abre outra ligação.
  pool.on('error', (e) => console.error('Ligação com o banco perdida:', e.message))
  return new Kysely<Tabelas>({ dialect: new PostgresDialect({ pool }) })
}

/** Cada mudança no banco entra no fim da lista e roda uma vez só. Nunca altere uma que já foi ao ar. */
const MUDANCAS: string[][] = [[
  `create table partidas (
    usuario_id text primary key references usuarios(id) on delete cascade,
    revisao integer not null, aberta integer not null default 0, envio text not null, versao integer not null,
    ouro double precision not null, maior_andar integer not null, runas jsonb not null, grupo jsonb not null, resto jsonb not null,
    ultima_vez timestamptz not null, criada_em timestamptz not null default now(), salva_em timestamptz not null default now(),
    suspeitas integer not null default 0, motivo text)`,
  `create table alunos (
    usuario_id text not null references partidas(usuario_id) on delete cascade, id text not null, ordem integer not null,
    nome text not null, materia text not null, traco text not null, nivel integer not null, xp double precision not null,
    mestre boolean not null, heroi text, runas jsonb not null, talento jsonb not null,
    primary key (usuario_id, id))`,
  `create table itens (
    usuario_id text not null references partidas(usuario_id) on delete cascade, id text not null, ordem integer not null,
    aluno_id text, nome text not null, tipo text not null, raridade text not null, nivel double precision not null,
    bonus jsonb not null, melhoria integer, original jsonb, travado boolean,
    primary key (usuario_id, id))`,
  `create table copias (
    id bigserial primary key, usuario_id text not null references usuarios(id) on delete cascade,
    revisao integer not null, partida jsonb not null, guardada_em timestamptz not null default now())`,
  'create index copias_do_usuario on copias (usuario_id, id desc)',
  // Sem apagar junto: com um registro, o usuário não sai do banco.
  `create table registros (
    id bigserial primary key, usuario_id text not null references usuarios(id), acao text not null,
    feito_por text not null, ip text not null, detalhes jsonb not null, feito_em timestamptz not null default now())`,
  'create index registros_do_usuario on registros (usuario_id, id)',
]]

export async function atualizarBanco(db: Banco) {
  await db.transaction().execute(async (t) => {
    await sql`create table if not exists migracoes (numero integer primary key, feita_em timestamptz not null default now())`.execute(t)
    // Dois servidores subindo juntos não podem mudar o banco ao mesmo tempo.
    await sql`lock table migracoes in exclusive mode`.execute(t)
    const feitas = new Set((await t.selectFrom('migracoes').select('numero').execute()).map((m) => m.numero))
    for (const [i, passos] of MUDANCAS.entries()) {
      if (feitas.has(i + 1)) continue
      for (const p of passos) await sql.raw(p).execute(t)
      await t.insertInto('migracoes').values({ numero: i + 1 }).execute()
    }
  })
}
