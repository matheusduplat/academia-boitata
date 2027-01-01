import type { EstadoJogo } from '@boitata/combate'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Salvo } from '../src/partidas/gravacao.ts'
import { criarConta, envio, jogada, montarServidor, salvo, type Servidor } from './apoio.ts'

let s: Servidor
let cookie: string
let conta: string
beforeAll(async () => { s = await montarServidor() }, 60_000)
afterAll(() => s.fechar())

interface Lida { revisao: number; envio: string; versao: number; ha: number; estado: Salvo | null }
const ler = async (c = cookie, id = conta) => (await s.pedir('/api/partida/abrir', { metodo: 'POST', cookie: c, corpo: { conta: id } })).json() as Promise<Lida>
const salvar = async (corpo: object | null, c = cookie) => { const r = await s.pedir('/api/partida', { metodo: 'PUT', corpo: corpo && { conta, ...corpo }, cookie: c }); return { status: r.status, corpo: await r.json() as Record<string, unknown> } }
const novo = async () => { ({ cookie, id: conta } = await criarConta(s)) }
/** O relógio é o do servidor; o resto volta igual. */
const semHora = ({ jogo: { ultimaVez: _, ...jogo }, ...resto }: Salvo) => ({ jogo, ...resto })

describe('partida no banco', () => {
  it('volta igual: alunos, itens em uso e guardados, e a luta em andamento', async () => {
    await novo()
    expect(await ler()).toMatchObject({ revisao: 0, estado: null })
    const partida: Salvo = { jogo: jogada(20), andarEscolhido: 2, guia: false }
    const e = envio(0, partida)
    expect(await salvar(e)).toMatchObject({ status: 200, corpo: { revisao: 1, envio: e.envio } })
    const lida = await ler()
    expect(lida).toMatchObject({ revisao: 2, envio: e.envio, versao: 7 })
    expect(semHora(lida.estado!)).toEqual(semHora(partida))
    // Cada item e aluno é uma linha, que o painel e a Feira vão poder ler.
    const total = partida.jogo.itens.length + partida.jogo.alunos.flatMap((a) => Object.values(a.equipamentos)).length
    expect(await s.db.selectFrom('itens').selectAll().execute()).toHaveLength(total)
  })

  it('grava só o que mudou, e tira o que foi vendido', async () => {
    await novo()
    const um = jogada()
    await salvar(envio(0, salvo(um)))
    const [vendido, trocado] = um.itens
    const dois: EstadoJogo = { ...um, ouro: um.ouro + 50, itens: um.itens.slice(1).map((i) => (i.id === trocado!.id ? { ...i, travado: true } : i)).reverse() }
    expect((await salvar(envio(1, salvo(dois)))).status).toBe(200)
    const { estado } = await ler()
    expect(semHora(estado!)).toEqual(semHora(salvo(dois)))
    expect(estado!.jogo.itens.some((i) => i.id === vendido!.id)).toBe(false)
  })

  it('não deixa um aparelho gravar por cima do outro', async () => {
    await novo()
    const [a, b] = [salvo(jogada(5)), salvo(jogada(6))]
    const primeiro = envio(0, a)
    await salvar(primeiro)
    expect(await salvar(envio(0, b))).toMatchObject({ status: 409, corpo: { revisao: 1, envio: primeiro.envio } })
    expect(semHora((await ler()).estado!)).toEqual(semHora(a))
  })

  it('abrir em outro aparelho tira a vez de quem ficou aberto', async () => {
    await novo()
    const e = envio(0, salvo(jogada(5)))
    await salvar(e)
    const { revisao } = await ler()
    expect(await salvar(envio(1, salvo(jogada(6))))).toMatchObject({ status: 409, corpo: { envio: e.envio } })
    expect((await salvar(envio(revisao, salvo(jogada(6))))).status).toBe(200)
  })

  it('com dois envios ao mesmo tempo, só um vale', async () => {
    await novo()
    for (const revisao of [0, 1]) {
      const r = await Promise.all([1, 2, 3].map((n) => salvar(envio(revisao, salvo(jogada(n + 3))))))
      expect(r.map((x) => x.status).sort()).toEqual([200, 409, 409])
    }
  })

  it('ninguém volta de andar, nem com a revisão certa', async () => {
    await novo()
    const longe = salvo(jogada(12))
    await salvar(envio(0, longe))
    expect(await salvar(envio(1, salvo(jogada(0))))).toMatchObject({ status: 422, corpo: { motivo: 'voltou de andar' } })
    expect((await ler()).estado!.jogo.maiorAndar).toBe(longe.jogo.maiorAndar)
  })

  it('começar do zero tira tudo do banco, registra o pedido, e nenhum aparelho traz o antigo de volta', async () => {
    await novo()
    await salvar(envio(0, salvo(jogada())))
    await salvar(envio(1, salvo(jogada(15)), { troca: true }))
    expect((await s.pedir('/api/partida/zerar', { metodo: 'POST', cookie, corpo: { conta: 'outra' } })).status).toBe(401)
    expect((await s.pedir('/api/partida/zerar', { metodo: 'POST', cookie, corpo: { conta } })).status).toBe(200)
    for (const tabela of ['partidas', 'alunos', 'itens', 'copias'] as const) expect(await s.db.selectFrom(tabela).select('usuario_id').where('usuario_id', '=', conta).execute()).toEqual([])
    expect(await s.db.selectFrom('registros').select(['acao', 'feito_por', 'ip']).where('usuario_id', '=', conta).execute()).toEqual([{ acao: 'progresso zerado', feito_por: conta, ip: '10.0.0.1' }])
    // O outro aparelho ainda não sabe do recomeço, nem com a revisão certa.
    for (const revisao of [0, 2]) expect((await salvar(envio(revisao, salvo(jogada())))).status).toBe(409)
    expect(await ler()).toMatchObject({ recomeco: 1, revisao: 0, estado: null })
    expect((await salvar(envio(0, salvo(jogada(3, 9)), { recomeco: 1 }))).status).toBe(200)
  })

  it('ao fechar, o último envio vale mesmo sem a resposta do anterior, em qualquer ordem', async () => {
    const base = jogada()
    const com = (ouro: number) => salvo({ ...base, ouro })
    for (const ordem of ['certa', 'trocada', 'só o último']) {
      await novo()
      await salvar(envio(0, com(1)))
      const { revisao } = await ler()
      const um = envio(revisao, com(2))
      const dois = envio(revisao, com(3), { pendentes: [um.envio] })
      const r = []
      for (const e of ordem === 'certa' ? [um, dois] : ordem === 'trocada' ? [dois, um] : [dois]) r.push((await salvar(e)).status)
      expect(r, ordem).toEqual(ordem === 'certa' ? [200, 200] : ordem === 'trocada' ? [200, 409] : [200])
      expect((await ler()).estado!.jogo.ouro, ordem).toBe(3)
    }
    // Se outro aparelho abriu no meio, o que ficou para trás não grava mais.
    await novo()
    const um = envio(0, com(1))
    await salvar(um)
    await ler()
    expect((await salvar(envio(0, com(3), { pendentes: [um.envio] }))).status).toBe(409)
  })

  it('item que não mudou pode vir só com o nome', async () => {
    await novo()
    const e = jogada()
    await salvar(envio(0, salvo(e)))
    const nomes = { ...e, itens: e.itens.map((i, n) => (n ? i.id : { ...i, travado: true })) } as never
    expect((await salvar(envio(1, salvo(nomes)))).status).toBe(200)
    const { itens } = (await ler()).estado!.jogo
    expect(itens.map((i) => i.id)).toEqual(e.itens.map((i) => i.id))
    expect(itens[0]).toMatchObject({ travado: true })
    expect((await salvar(envio(3, salvo({ ...e, itens: ['nao-existe'] } as never)))).status).toBe(422)
  })

  it('guarda no máximo dez cópias, uma por hora ou a cada troca', async () => {
    await novo()
    const id = conta
    for (let i = 0; i < 14; i++) await salvar(envio(i, salvo(jogada(3)), { troca: i > 1 }))
    expect(await s.db.selectFrom('copias').selectAll().where('usuario_id', '=', id).execute()).toHaveLength(10)
    for (let i = 14; i < 16; i++) await salvar(envio(i, salvo(jogada(3))))
    const ultima = await s.db.selectFrom('copias').select('revisao').where('usuario_id', '=', id).orderBy('id', 'desc').executeTakeFirst()
    expect(ultima!.revisao).toBe(13)
  })

  it('conta o tempo fora pelo relógio do servidor', async () => {
    await novo()
    const e = salvo({ ...jogada(), ultimaVez: Date.now() + 9e9 })
    await salvar(envio(0, e, { ha: 60_000 }))
    expect((await ler()).ha).toBeGreaterThanOrEqual(60_000)
    expect((await ler()).ha).toBeLessThan(70_000)
    // Um aparelho com a hora adiantada não cria tempo que não passou.
    await salvar(envio(3, e, { ha: -9e9 }))
    expect((await ler()).ha).toBeLessThan(10_000)
    // Nem diz que estava fora desde antes do que já se sabia.
    await salvar(envio(5, e, { ha: 9e9 }))
    expect((await ler()).ha).toBeLessThan(10_000)
  })

  it('recusa partida impossível e pedido torto, sem mexer no que estava salvo', async () => {
    await novo()
    const bom = jogada()
    await salvar(envio(0, salvo(bom)))
    const [item, ...itens] = bom.itens
    const ruins: EstadoJogo[] = [
      { ...bom, itens: [{ ...item!, bonus: { poder: 99_999 } }, ...itens] }, { ...bom, itens: [...bom.itens, item!] }, { ...bom, maiorAndar: 999 }, { ...bom, ouro: 1e12 },
      { ...bom, alunos: bom.alunos.map((a) => ({ ...a, nivel: 500 })) }, { ...bom, alunos: 'nada' as never },
    ]
    for (const jogo of ruins) expect((await salvar(envio(1, salvo(jogo)))).status).toBe(422)
    for (const corpo of [null, {}, { ...envio(1, salvo(bom)), revisao: -1 }, { ...envio(1, salvo(bom)), envio: 'x' }, { ...envio(1, salvo(bom)), estado: null }, { ...envio(1, salvo(bom)), recomeco: undefined }, { revisao: 1, envio: 'envio-abcdef', versao: 7, ha: 0 }]) expect((await salvar(corpo)).status).toBe(400)
    expect(await ler()).toMatchObject({ revisao: 2 })
  })

  it('marca, sem recusar, um ganho rápido demais', async () => {
    await novo()
    const e = { ...jogada(), maiorAndar: 2, parada: 1 }
    await salvar(envio(0, salvo(e)))
    expect((await salvar(envio(1, salvo({ ...e, maiorAndar: 29 })))).status).toBe(200)
    expect(await s.db.selectFrom('partidas').select(['suspeitas', 'motivo']).where('suspeitas', '>', 0).execute()).toEqual([{ suspeitas: 1, motivo: 'andares' }])
  })

  it('cada um só vê a sua, e sem entrar não se vê nada', async () => {
    await novo()
    await salvar(envio(0, salvo(jogada())))
    const outra = await criarConta(s)
    expect(await ler(outra.cookie, outra.id)).toMatchObject({ revisao: 0, estado: null })
    // Com o cookie de uma conta e o progresso de outra, nada é lido nem gravado.
    expect((await salvar(envio(0, salvo(jogada())), outra.cookie)).status).toBe(401)
    expect(await ler(outra.cookie)).toEqual({ erro: 'sessao' })
    expect((await s.pedir('/api/partida/abrir', { metodo: 'POST' })).status).toBe(401)
    expect((await s.pedir('/api/dados')).status).toBe(401)
    const dados = await (await s.pedir('/api/dados', { cookie })).json() as { partida: Salvo }
    expect(dados.partida.jogo.alunos.length).toBeGreaterThan(0)
    expect((await s.pedir('/api/partida', { metodo: 'PUT', corpo: envio(0, salvo(jogada())) })).status).toBe(401)
  })
})
