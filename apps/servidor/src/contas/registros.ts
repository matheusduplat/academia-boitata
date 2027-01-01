import { randomUUID } from 'node:crypto'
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

/** Um endereço de confirmação mandado antes de a conta ser apagada não vale para quem se cadastrou depois. */
export async function reativadaDepoisDe(db: Banco, email: string, segundos: number) {
  const r = await sql`select 1 from registros r join usuarios u on u.id = r.usuario_id where u.email = ${email.toLowerCase()} and r.acao = 'conta reativada' and floor(extract(epoch from r.feito_em)) > ${segundos}`.execute(db)
  return r.rows.length > 0
}

/** Por quanto tempo fica o nome e o e-mail de quem apagou a conta. Está escrito também na página de privacidade e no aviso do jogo. */
export const MESES_GUARDADOS = 6
/** Este final de endereço não existe na internet, e nunca será o de alguém. */
const SEM_PESSOA = '@apagada.invalid'

/** Passado o prazo, sobra só o que aconteceu, sem dizer com quem. O e-mail fica livre para uma conta nova. */
export const esquecerPessoas = (db: Banco) => db.transaction().execute(async (t) => {
  const { rows } = await sql<{ id: string }>`update usuarios set name = 'Conta apagada', email = 'apagada-' || lower(id) || ${SEM_PESSOA}, image = null
    where "apagadaEm" < now() - make_interval(months => ${MESES_GUARDADOS}) and email not like ${`%${SEM_PESSOA}`} returning id`.execute(t)
  if (rows.length) await t.updateTable('registros').set({ ip: '' }).where('usuario_id', 'in', rows.map((r) => r.id)).execute()
  return rows.length
})

export async function estaApagada(db: Banco, id: string) {
  return (await sql`select 1 from usuarios where id = ${id} and "apagadaEm" is not null`.execute(db)).rows.length > 0
}

export async function contaApagada(db: Banco, email: string): Promise<string | null> {
  if (email.trim().toLowerCase().endsWith(SEM_PESSOA)) return null
  const r = await sql<{ id: string }>`select id from usuarios where email = ${email.trim().toLowerCase()} and "apagadaEm" is not null`.execute(db)
  return r.rows[0]?.id ?? null
}

/** Volta a valer, sem progresso. Com cadastro novo, tem nome e senha novos, e o e-mail precisa ser confirmado outra vez. Tudo ou nada. */
export const reativarConta = (db: Banco, usuario: string, ip: string, cadastro?: { nome: string; senha: string }) => db.transaction().execute(async (t) => {
  const r = !cadastro
    ? await sql`update usuarios set "apagadaEm" = null, "apagadaPor" = null, "updatedAt" = now() where id = ${usuario} and "apagadaEm" is not null`.execute(t)
    : await sql`update usuarios set "apagadaEm" = null, "apagadaPor" = null, "updatedAt" = now(), name = ${cadastro.nome}, "emailVerified" = false where id = ${usuario} and "apagadaEm" is not null`.execute(t)
  if (!r.numAffectedRows) return false
  // Um login feito no mesmo instante em que a conta foi apagada pode ter deixado algo para trás.
  await sql`delete from sessoes where "userId" = ${usuario}`.execute(t)
  await sql`delete from acessos where "userId" = ${usuario} and "providerId" = 'credential'`.execute(t)
  if (cadastro) await sql`insert into acessos (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt") values (${randomUUID()}, ${usuario}, 'credential', ${usuario}, ${cadastro.senha}, now(), now())`.execute(t)
  await registrar(t, usuario, 'conta reativada', { id: usuario, ip })
  return true
})
