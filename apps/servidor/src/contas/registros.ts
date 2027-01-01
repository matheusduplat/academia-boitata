import { sql, type Transaction } from 'kysely'
import type { Banco, Tabelas } from '../comum/banco.ts'

/** Quem pediu, e de onde. */
export interface Autor { id: string; ip: string }
type Acao = 'conta apagada' | 'conta reativada' | 'progresso zerado'

const registrar = (t: Transaction<Tabelas>, usuario_id: string, acao: Acao, { id, ip }: Autor, detalhes: object = {}) =>
  t.insertInto('registros').values({ usuario_id, acao, feito_por: id, ip, detalhes: JSON.stringify(detalhes) }).execute()

/** Quantas vezes a pessoa recomeçou. O aparelho que não souber do último recomeço não pode trazer o progresso antigo de volta. */
export async function recomecosDe(t: Transaction<Tabelas> | Banco, usuario: string) {
  const r = await t.selectFrom('registros').select((e) => e.fn.countAll<string>().as('n')).where('usuario_id', '=', usuario).where('acao', 'in', ['conta apagada', 'progresso zerado']).executeTakeFirstOrThrow()
  return Number(r.n)
}

/** O progresso sai do banco de verdade, com as cópias. Devolve um resumo, para o registro. */
async function tirarProgresso(t: Transaction<Tabelas>, usuario: string) {
  const p = await t.deleteFrom('partidas').where('usuario_id', '=', usuario).returning(['maior_andar', 'ouro', 'criada_em']).executeTakeFirst()
  await t.deleteFrom('copias').where('usuario_id', '=', usuario).execute()
  return p ? { maiorAndar: p.maior_andar, ouro: p.ouro, comecouEm: p.criada_em } : { semProgresso: true }
}

export const zerarProgresso = (db: Banco, usuario: string, autor: Autor) => db.transaction().execute(async (t) => {
  await registrar(t, usuario, 'progresso zerado', autor, await tirarProgresso(t, usuario))
})

/** A linha do usuário fica, marcada. O resto sai: progresso, senha, ligação com o Google e acessos abertos. */
export const apagarConta = (db: Banco, usuario: string, autor: Autor) => db.transaction().execute(async (t) => {
  // Sem senha nem acesso nenhum guardado, o e-mail pode ser dado como livre: quem provar que é dono dele reativa a conta.
  const r = await sql`update usuarios set "apagadaEm" = now(), "apagadaPor" = ${autor.id}, "emailVerified" = true, image = null where id = ${usuario} and "apagadaEm" is null`.execute(t)
  if (!r.numAffectedRows) return
  const resumo = await tirarProgresso(t, usuario)
  for (const q of [sql`delete from sessoes where "userId" = ${usuario}`, sql`delete from acessos where "userId" = ${usuario}`, sql`delete from verificacoes where value = ${usuario}`]) await q.execute(t)
  await registrar(t, usuario, 'conta apagada', autor, resumo)
})

export async function contaApagada(db: Banco, email: string): Promise<string | null> {
  const r = await sql<{ id: string }>`select id from usuarios where email = ${email.trim().toLowerCase()} and "apagadaEm" is not null`.execute(db)
  return r.rows[0]?.id ?? null
}

/** Volta a valer, sem progresso. Com nome, veio de um cadastro novo, e o e-mail precisa ser confirmado outra vez. */
export const reativarConta = (db: Banco, usuario: string, ip: string, nome?: string) => db.transaction().execute(async (t) => {
  const r = nome === undefined
    ? await sql`update usuarios set "apagadaEm" = null, "apagadaPor" = null, "updatedAt" = now() where id = ${usuario} and "apagadaEm" is not null`.execute(t)
    : await sql`update usuarios set "apagadaEm" = null, "apagadaPor" = null, "updatedAt" = now(), name = ${nome}, "emailVerified" = false where id = ${usuario} and "apagadaEm" is not null`.execute(t)
  if (!r.numAffectedRows) return false
  await registrar(t, usuario, 'conta reativada', { id: usuario, ip })
  return true
})
