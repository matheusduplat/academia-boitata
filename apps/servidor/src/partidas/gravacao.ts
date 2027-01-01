import { porQueNaoPode, ritmoEstranho, type Aluno, type EstadoJogo, type Item, type TipoItem } from '@boitata/combate'
import type { Transaction } from 'kysely'
import { recomecosDe } from '../contas/registros.ts'
import type { Banco, LinhaAluno, LinhaItem, Tabelas } from '../comum/banco.ts'

/** O que o navegador guarda: a partida e duas escolhas de tela. */
export interface Salvo { jogo: EstadoJogo; andarEscolhido: number | null; guia: boolean }
export interface Envio {
  /** A revisão em que o navegador se baseou. Se outro aparelho salvou depois, não vale. */
  revisao: number
  /** Nome único deste envio, para o navegador reconhecer o seu quando a resposta se perde. */
  envio: string
  versao: number
  /** Há quantos milissegundos foi a última vez no jogo. Assim o relógio do aparelho não importa. */
  ha: number
  /** Quantos recomeços este aparelho conhece. */
  recomeco: number
  /** Envios anteriores deste aparelho, ainda sem resposta: um deles pode ser o que está no banco. */
  pendentes?: string[]
  /** Ao fechar a página cabe pouco: um item que não mudou vem só com o nome. */
  estado: Salvo
  /** Está trocando uma partida por outra: guarda a anterior. */
  troca?: boolean
}
export type Resposta = { tipo: 'salva'; revisao: number; envio: string } | { tipo: 'conflito'; revisao: number; envio: string; aberta: number } | { tipo: 'recusada'; motivo: string }

const COPIAS = 10
const ENTRE_COPIAS = 60 * 60_000
const LOTE = 200

const texto = (x: unknown) => JSON.stringify(x)
/** O banco muda a ordem dos campos; em ordem fixa, dá para ver se algo mudou mesmo. */
const emOrdem = (x: object) => texto(Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))))
const semVazios = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined)) as T

const linhaDoAluno = (usuario_id: string, a: Aluno, ordem: number): LinhaAluno =>
  ({ usuario_id, id: a.id, ordem, nome: a.nome, materia: a.materia, traco: a.traco, nivel: a.nivel, xp: a.xp, mestre: !!a.mestre, heroi: a.heroi ?? null, runas: texto(a.runas), talento: emOrdem(a.talento) })
const linhaDoItem = (usuario_id: string, i: Item, ordem: number, aluno_id: string | null): LinhaItem =>
  ({ usuario_id, id: i.id, ordem, aluno_id, nome: i.nome, tipo: i.tipo, raridade: i.raridade, nivel: i.nivel, bonus: emOrdem(i.bonus), melhoria: i.melhoria ?? null, original: i.original ? emOrdem(i.original) : null, travado: i.travado ?? null })
function linhasDe(usuario: string, e: EstadoJogo) {
  const equipados = e.alunos.flatMap((a) => Object.values(a.equipamentos).flatMap((i) => (i ? [[i, a.id] as const] : [])))
  return {
    alunos: e.alunos.map((a, i) => linhaDoAluno(usuario, a, i)),
    itens: [...e.itens.map((i, n) => linhaDoItem(usuario, i, n, null)), ...equipados.map(([i, aluno], n) => linhaDoItem(usuario, i, n, aluno))],
  }
}
const itemDe = (l: LinhaItem) => semVazios({ id: l.id, nome: l.nome, tipo: l.tipo, raridade: l.raridade, nivel: l.nivel, bonus: l.bonus, melhoria: l.melhoria, original: l.original, travado: l.travado }) as unknown as Item

type T = Transaction<Tabelas> | Banco
async function lerLinha(t: T, usuario: string, travar = false) {
  const q = t.selectFrom('partidas').selectAll().where('usuario_id', '=', usuario)
  return (travar ? q.forUpdate() : q).executeTakeFirst()
}
type Linha = NonNullable<Awaited<ReturnType<typeof lerLinha>>>

async function montar(t: T, p: Linha): Promise<Salvo> {
  const alunos = await t.selectFrom('alunos').selectAll().where('usuario_id', '=', p.usuario_id).orderBy('ordem').execute()
  const itens = await t.selectFrom('itens').selectAll().where('usuario_id', '=', p.usuario_id).orderBy('ordem').execute()
  const { andarEscolhido, guia, ...resto } = p.resto as Record<string, unknown> & { andarEscolhido: number | null; guia: boolean }
  const doAluno = new Map<string, Aluno['equipamentos']>()
  for (const l of itens) if (l.aluno_id !== null) doAluno.set(l.aluno_id, { ...doAluno.get(l.aluno_id), [l.tipo as TipoItem]: itemDe(l) })
  const jogo = {
    ...resto, ouro: p.ouro, maiorAndar: p.maior_andar, runas: p.runas, grupo: p.grupo, ultimaVez: p.ultima_vez.getTime(),
    itens: itens.filter((l) => l.aluno_id === null).map(itemDe),
    alunos: alunos.map((l) => ({
      id: l.id, nome: l.nome, materia: l.materia, traco: l.traco, nivel: l.nivel, xp: l.xp, talento: l.talento, runas: l.runas,
      equipamentos: doAluno.get(l.id) ?? {}, mestre: l.mestre, ...(l.heroi && { heroi: l.heroi }),
    })),
  } as unknown as EstadoJogo
  return { jogo, andarEscolhido, guia }
}

/** Grava só as linhas que mudaram: a mochila inteira a cada envio pesaria no banco. */
async function gravarLinhas(t: Transaction<Tabelas>, usuario: string, antes: EstadoJogo | null, agora: EstadoJogo) {
  const [de, para] = [antes ? linhasDe(usuario, antes) : { alunos: [], itens: [] }, linhasDe(usuario, agora)]
  for (const tabela of ['alunos', 'itens'] as const) {
    const velhas = new Map<string, string>(de[tabela].map((l) => [l.id, texto(l)]))
    const mudaram = (para[tabela] as (LinhaAluno | LinhaItem)[]).filter((l) => velhas.get(l.id) !== texto(l))
    const ficam = new Set<string>(para[tabela].map((l) => l.id))
    const saem = [...velhas.keys()].filter((id) => !ficam.has(id))
    // Apaga e escreve de novo, no mesmo passo: as duas tabelas seguem o mesmo caminho, sem listar colunas.
    const tirar = [...saem, ...mudaram.filter((l) => velhas.has(l.id)).map((l) => l.id)]
    for (let i = 0; i < tirar.length; i += LOTE) await t.deleteFrom(tabela).where('usuario_id', '=', usuario).where('id', 'in', tirar.slice(i, i + LOTE)).execute()
    for (let i = 0; i < mudaram.length; i += LOTE) await t.insertInto(tabela).values(mudaram.slice(i, i + LOTE) as never).execute()
  }
}

async function guardarCopia(t: Transaction<Tabelas>, p: Linha, antes: Salvo, sempre: boolean) {
  const ultima = await t.selectFrom('copias').select('guardada_em').where('usuario_id', '=', p.usuario_id).orderBy('id', 'desc').limit(1).executeTakeFirst()
  if (!sempre && ultima && Date.now() - ultima.guardada_em.getTime() < ENTRE_COPIAS) return
  await t.insertInto('copias').values({ usuario_id: p.usuario_id, revisao: p.revisao, partida: texto({ versao: p.versao, ...antes }) }).execute()
  const sobram = t.selectFrom('copias').select('id').where('usuario_id', '=', p.usuario_id).orderBy('id', 'desc').limit(COPIAS)
  await t.deleteFrom('copias').where('usuario_id', '=', p.usuario_id).where('id', 'not in', sobram).execute()
}

/**
 * Passa a partida para quem está abrindo o jogo agora: a revisão sobe, e o aparelho que ficou aberto em outro lugar não consegue mais gravar.
 * O `envio` continua o do último progresso salvo, para quem abre saber se ele saiu dali.
 */
export async function abrirPartida(db: Banco, usuario: string) {
  return db.transaction().execute(async (t) => {
    const p = await lerLinha(t, usuario, true)
    const recomeco = await recomecosDe(t, usuario)
    if (!p) return { recomeco, revisao: 0, envio: '', versao: 0, ha: 0, salvaHa: 0, estado: null }
    await t.updateTable('partidas').set({ revisao: p.revisao + 1, aberta: p.revisao + 1 }).where('usuario_id', '=', usuario).execute()
    return { recomeco, revisao: p.revisao + 1, envio: p.envio, versao: p.versao, ha: Math.max(0, Date.now() - p.ultima_vez.getTime()), salvaHa: Math.max(0, Date.now() - p.salva_em.getTime()), estado: await montar(t, p) }
  })
}

const conflito = (p: Linha | undefined): Resposta => ({ tipo: 'conflito', revisao: p?.revisao ?? 0, envio: p?.envio ?? '', aberta: p?.aberta ?? 0 })

/** Troca os itens que vieram só com o nome pelos do banco. Null se algum não estiver lá. */
function completar(estado: Salvo, antes: Salvo | null): Salvo | null {
  const itens = estado.jogo?.itens as (Item | string)[] | undefined
  if (!Array.isArray(itens) || !itens.some((i) => typeof i === 'string')) return estado
  const daqui = new Map(antes?.jogo.itens.map((i) => [i.id, i]))
  const inteiros = itens.map((i) => (typeof i === 'string' ? daqui.get(i) : i))
  return inteiros.includes(undefined) ? null : { ...estado, jogo: { ...estado.jogo, itens: inteiros as Item[] } }
}

/** Grava tudo ou nada. */
export async function salvarPartida(db: Banco, usuario: string, { recomeco, revisao, envio, versao, ha, estado: enviado, troca, pendentes = [] }: Envio): Promise<Resposta> {
  return db.transaction().execute(async (t): Promise<Resposta> => {
    const p = await lerLinha(t, usuario, true)
    // Ao fechar a página, o último envio sai sem esperar a resposta do anterior: vale se o que está no banco é deste mesmo aparelho.
    const deSeguida = !!p && revisao >= p.aberta && revisao < p.revisao && pendentes.includes(p.envio)
    if (((p?.revisao ?? 0) !== revisao && !deSeguida) || recomeco !== await recomecosDe(t, usuario)) return conflito(p)
    const agora = new Date()
    const antes = p ? await montar(t, p) : null
    const estado = completar(enviado, antes)
    const motivo = estado ? porQueNaoPode(estado.jogo) : 'itens'
    if (!estado || motivo) return { tipo: 'recusada', motivo: motivo ?? 'itens' }
    // Ninguém volta de andar: quem quer recomeçar passa por `zerarProgresso`.
    if (antes && !troca && estado.jogo.maiorAndar < antes.jogo.maiorAndar) return { tipo: 'recusada', motivo: 'voltou de andar' }
    if (p && antes) await guardarCopia(t, p, antes, !!troca)
    const nova = { revisao: (p?.revisao ?? 0) + 1, envio, versao, salva_em: agora }
    const { alunos: _a, itens: _i, ouro, maiorAndar, runas, grupo, ultimaVez: _u, ...resto } = estado.jogo
    const estranho = p && antes && !troca ? ritmoEstranho(antes.jogo, estado.jogo, (agora.getTime() - p.salva_em.getTime()) / 1000) : null
    // O tempo fora não pode ter começado antes da última vez que já se conhecia.
    const desde = Math.max(agora.getTime() - Math.max(0, ha), p && antes && !troca ? p.ultima_vez.getTime() : 0)
    const linha = {
      ...nova, ouro, maior_andar: maiorAndar, runas: texto(runas), grupo: texto(grupo),
      resto: texto({ ...resto, andarEscolhido: estado.andarEscolhido, guia: estado.guia }), ultima_vez: new Date(desde),
      suspeitas: (p?.suspeitas ?? 0) + (estranho ? 1 : 0), motivo: estranho ?? p?.motivo ?? null,
    }
    if (p) await t.updateTable('partidas').set(linha).where('usuario_id', '=', usuario).execute()
    else {
      // Dois aparelhos podem criar a primeira partida ao mesmo tempo; só um consegue.
      const criou = await t.insertInto('partidas').values({ usuario_id: usuario, ...linha }).onConflict((c) => c.column('usuario_id').doNothing()).returning('revisao').executeTakeFirst()
      if (!criou) return conflito(await lerLinha(t, usuario))
    }
    await gravarLinhas(t, usuario, antes?.jogo ?? null, estado.jogo)
    return { tipo: 'salva', revisao: nova.revisao, envio }
  })
}

/** Tudo o que há sobre a pessoa além da conta, para ela baixar. */
export async function dadosDe(db: Banco, usuario: string) {
  const p = await lerLinha(db, usuario)
  const copias = await db.selectFrom('copias').select(['revisao', 'guardada_em', 'partida']).where('usuario_id', '=', usuario).orderBy('id', 'desc').execute()
  const registros = await db.selectFrom('registros').select(['acao', 'feito_por', 'ip', 'detalhes', 'feito_em']).where('usuario_id', '=', usuario).orderBy('id').execute()
  return { partida: p && { salvaEm: p.salva_em, ...(await montar(db, p)) }, copias, registros }
}
