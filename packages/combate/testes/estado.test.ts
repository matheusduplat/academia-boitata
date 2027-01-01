import { describe, expect, it } from 'vitest'
import { concluirBatalha, criarSorte, equipar, gerarItem, iniciarExpedicao, INICIOS, melhorarEquipado, novoJogo, partidaCompleta, partidaValida, type EstadoJogo } from '../src/index.ts'
import { antiga } from './apoio.ts'

describe('partida salva', () => {
  const item = gerarItem('i', 6, criarSorte(4))
  const base: EstadoJogo = { ...novoJogo(5, 1000), ouro: 1e6, itens: [item, gerarItem('j', 6, criarSorte(5))] }
  const jogada = concluirBatalha(iniciarExpedicao(melhorarEquipado(equipar(base, 'aluno-1', 'i'), 'aluno-1', item.tipo)))
  const lida = (e: unknown) => JSON.parse(JSON.stringify(e))

  it('aceita partidas de verdade, em qualquer momento', () => {
    let e = novoJogo(3, 0)
    for (let k = 0; k < 40; k++) {
      expect(partidaValida(lida(e))).toBe(true)
      expect(partidaCompleta(lida(e))).toBe(true)
      e = k % 2 ? concluirBatalha(e) : iniciarExpedicao(e)
    }
    expect(e.alunos.length).toBeGreaterThan(3) // com herói
    expect(partidaValida(lida(jogada))).toBe(true)
  })
  it('aceita versões antigas, que precisam ser completadas', () => {
    for (const falta of ['metas', 'construcoes', 'runasCompradas', 'parada'] as const) {
      const { [falta]: _, ...antiga } = lida(jogada)
      expect(partidaValida(antiga), falta).toBe(true)
      expect(partidaCompleta(antiga), falta).toBe(false)
    }
    // A luta em andamento de outra versão não impede de abrir; ela só recomeça.
    const outra = { ...lida(jogada), expedicao: { andar: 3, log: [] } }
    expect(partidaValida(outra)).toBe(true)
    expect(partidaCompleta(outra)).toBe(false)
  })
  it('aceita quem começou antes da escolha do professor, e recusa um professor inicial que não existe', () => {
    expect(partidaValida(lida(antiga(3)))).toBe(true)
    expect(partidaCompleta(lida(antiga(3)))).toBe(true)
    for (const { id } of INICIOS) expect(partidaValida(lida(novoJogo(3, 0, id)))).toBe(true)
    for (const inicial of ['ninguem', 'tico', 7]) expect(partidaValida({ ...lida(jogada), inicial })).toBe(false)
  })
  it('recusa o que não dá para jogar', () => {
    const j = lida(jogada)
    const comAluno = (extra: object) => ({ ...j, alunos: [{ ...j.alunos[0], ...extra }, ...j.alunos.slice(1)] })
    const ruins: Record<string, unknown> = {
      nada: null, texto: 'oi', lista: [], vazio: {},
      'sem alunos': { ...j, alunos: [], grupo: [] }, 'matéria desconhecida': comAluno({ materia: 'culinaria' }), 'matéria herdada': comAluno({ materia: 'toString' }),
      'nível em texto': comAluno({ nivel: '5' }), 'nível zero': comAluno({ nivel: 0 }), 'runa desconhecida': comAluno({ runas: ['gelo', null, null] }), 'runas de menos': comAluno({ runas: [] }),
      'sem talento': comAluno({ talento: null }), 'item ruim em uso': comAluno({ equipamentos: { manto: {} } }), 'aluno repetido': { ...j, alunos: [...j.alunos, j.alunos[0]] },
      'grupo vazio': { ...j, grupo: [] }, 'grupo de cinco': { ...j, alunos: [...'abcde'].map((id) => ({ ...j.alunos[0], id })), grupo: [...'abcde'] },
      'grupo com quem não existe': { ...j, grupo: ['ninguem'] }, 'grupo repetido': { ...j, grupo: ['aluno-1', 'aluno-1'] },
      'ouro negativo': { ...j, ouro: -1 }, 'ouro nulo': { ...j, ouro: null }, 'ouro infinito': { ...j, ouro: Infinity },
      'runas negativas': { ...j, runas: { ...j.runas, fogo: -1 } }, 'falta uma runa': { ...j, runas: { fogo: 1 } },
      'andar quebrado': { ...j, maiorAndar: 2.5 }, 'parada em texto': { ...j, parada: '3' }, 'sem hora': { ...j, ultimaVez: undefined },
      'item sem bônus': { ...j, itens: [{ ...item, bonus: undefined }] }, 'raridade desconhecida': { ...j, itens: [{ ...item, raridade: 'lendario' }] }, 'tipo desconhecido': { ...j, itens: [{ ...item, tipo: 'chapeu' }] },
      'metas em texto': { ...j, metas: 'todas' }, 'obra faltando': { ...j, construcoes: { biblioteca: 1 } },
    }
    for (const [nome, x] of Object.entries(ruins)) expect(partidaValida(x), nome).toBe(false)
  })
})
