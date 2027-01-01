import { describe, expect, it } from 'vitest'
import { chanceDeVencer, ANDARES, batalhaDaExpedicao, concluirBatalha, criarSorte, custoRecrutar, encaixarRuna, equipar, gerarItem, HEROIS, iniciarExpedicao, localDo, novoJogo, seguir, simularBatalha, xpDoAndar, type EstadoJogo } from '../src/index.ts'
import { antiga } from './apoio.ts'

describe('expedição', () => {
  it('trocas no meio da luta só valem na seguinte', () => {
    let e = iniciarExpedicao(novoJogo(1, 0))
    const antes = batalhaDaExpedicao(e.expedicao!)
    e = equipar({ ...e, itens: [gerarItem('i', 10, criarSorte(1))] }, 'aluno-1', 'i')
    e = encaixarRuna(e, 'aluno-2', 0, null)
    expect(batalhaDaExpedicao(e.expedicao!)).toEqual(antes)
    e = seguir(concluirBatalha(e))
    expect(e.expedicao!.grupo[1]!.equipamentos).toEqual(e.alunos[1]!.equipamentos)
    expect(e.expedicao!.grupo[2]!.runas[0]).toBeNull()
  })
  it('vencer desce um andar; perder recomeça o mesmo, com todos curados e um prêmio menor', () => {
    let vitorias = 0, derrotas = 0
    for (let s = 1; s < 25; s++) {
      let e = iniciarExpedicao(novoJogo(s, 0))
      for (let k = 0; k < 30; k++) {
        const { andar } = e.expedicao!
        const r = batalhaDaExpedicao(e.expedicao!)
        const n = concluirBatalha(e)
        expect(n.ouro).toBeGreaterThanOrEqual(e.ouro)
        expect(n.ultima).toMatchObject({ andar, vitoria: r.vitoria })
        const d = seguir(n)
        expect(d.expedicao!.fase).toBe('lutando')
        if (r.vitoria) {
          vitorias++
          expect(d.expedicao!.andar).toBe(Math.min(ANDARES, andar + 1))
        } else {
          derrotas++
          expect(d.expedicao!.andar).toBe(andar)
          expect(d.expedicao!.vidas).toEqual({})
          expect(n.derrotas).toBe(e.derrotas + 1)
          expect(n.ultima!.itens).toEqual([])
          expect(n.ultima!.xp).toBeLessThan(xpDoAndar(andar))
        }
        e = d
      }
    }
    expect(vitorias).toBeGreaterThan(20)
    expect(derrotas).toBeGreaterThan(20)
  })
  it('derrotas seguidas dão determinação, que some ao vencer ou trocar de andar', () => {
    const e: EstadoJogo = { ...novoJogo(1, 0), maiorAndar: 8, parada: 9, derrotas: 5 }
    expect(iniciarExpedicao(e).expedicao!.determinacao).toBeCloseTo(0.3)
    expect(iniciarExpedicao({ ...e, derrotas: 99 }).expedicao!.determinacao).toBe(0.6)
    expect(iniciarExpedicao(e, 3).expedicao!.determinacao).toBe(0)
    expect(iniciarExpedicao(e, 3).derrotas).toBe(0)
    const venceu = seguir(concluirBatalha(iniciarExpedicao({ ...e, parada: 1 })))
    expect(venceu.derrotas).toBe(0)
    expect(venceu.expedicao!.determinacao).toBe(0)
  })
  it('depois do Boitatá começa a segunda Ruína, com a corrupção zerada', () => {
    const forte = novoJogo(1, 0)
    let e: EstadoJogo = { ...forte, maiorAndar: 9, parada: 10, derrotas: 10, alunos: forte.alunos.map((a) => ({ ...a, nivel: 20, runas: ['vento', 'vento', null] })) }
    e = concluirBatalha(iniciarExpedicao(e))
    expect(e.ultima!.vitoria).toBe(true)
    e = seguir(e)
    expect(e.expedicao).toMatchObject({ andar: 11, corrupcao: 0, vidas: {} })
    expect(localDo(11)).toMatchObject({ indice: 1, andar: 1 })
    expect(localDo(20).chefe).toBe(true)
  })
  it('depois da Mula começa o Forte, e o jogo para no último andar dele', () => {
    expect(localDo(21)).toMatchObject({ indice: 2, andar: 1 })
    expect(localDo(30)).toMatchObject({ chefe: true, inimigos: ['ipupiara'] })
    const base = novoJogo(1, 0)
    const forte: EstadoJogo = { ...base, maiorAndar: 20, parada: 20, derrotas: 10, alunos: base.alunos.map((a) => ({ ...a, nivel: 40, runas: ['vento', 'vento', null] })) }
    const e = seguir(concluirBatalha(iniciarExpedicao(forte)))
    expect(e.expedicao).toMatchObject({ andar: 21, corrupcao: 0 })
    expect(localDo(ANDARES + 5).andar).toBe(10)
  })
  it('o Ipupiara resiste a Água, é fraco contra Fogo e molha o grupo todo', () => {
    const base = novoJogo(1, 0)
    const grupo = base.alunos.map((a) => ({ ...a, nivel: 40 }))
    const dano = (runa: 'fogo' | 'agua') => {
      const r = simularBatalha({ grupo: grupo.map((a) => ({ ...a, runas: [runa, 'vento', null] })), inimigos: ['ipupiara'], andar: 30, semente: 4 })
      expect(r.eventos.some((x) => x.tipo === 'acao' && x.nome === 'Maré Alta' && x.alvos.length > 1)).toBe(true)
      return r.eventos.filter((x) => x.tipo === 'dano' && x.alvo === 'ipupiara-0' && x.elemento === runa)
    }
    expect(dano('agua').every((x) => x.tipo === 'dano' && x.resistiu)).toBe(true)
    expect(dano('fogo').some((x) => x.tipo === 'dano' && !x.resistiu)).toBe(true)
  })
  it('professores entram um por vitória, uma vez só, e usam o feitiço próprio', () => {
    const forte = antiga(1)
    let e: EstadoJogo = { ...forte, maiorAndar: 12, parada: 1, alunos: forte.alunos.map((a) => ({ ...a, nivel: 15 })) }
    const chegaram: (string | undefined)[] = []
    for (let k = 0; k < 4; k++) { e = concluirBatalha(iniciarExpedicao(e, 1)); chegaram.push(e.ultima!.heroi) }
    expect(chegaram).toEqual(['quiteria', 'zuri', undefined, undefined])
    expect(e.grupo).toHaveLength(4)
    expect(custoRecrutar(e)).toBe(custoRecrutar(forte))
    const r = simularBatalha({ grupo: [e.alunos.find((a) => a.heroi === 'quiteria')!], inimigos: ['caixote', 'caixote'], andar: 9, semente: 2 })
    expect(r.eventos.some((x) => x.tipo === 'acao' && x.nome === HEROIS.quiteria.feitico.nome)).toBe(true)
  })
  it('sem nenhum comando, o grupo passa do andar 8', () => {
    for (let s = 1; s <= 8; s++) {
      let e = iniciarExpedicao(novoJogo(s, 0))
      for (let k = 0; k < 500 && e.maiorAndar < 8; k++) e = seguir(concluirBatalha(e))
      expect(e.maiorAndar).toBeGreaterThanOrEqual(8)
    }
  })
  it('o jogador pode mandar o grupo para qualquer andar liberado', () => {
    const base: EstadoJogo = { ...novoJogo(1, 0), maiorAndar: 6, parada: 4 }
    expect(iniciarExpedicao(base).expedicao!.andar).toBe(4)
    expect(iniciarExpedicao(base, 2).expedicao!.andar).toBe(2)
    expect(iniciarExpedicao(base, 10).expedicao!.andar).toBe(7)
    expect(iniciarExpedicao(base, 0).expedicao!.andar).toBe(1)
    const lutando = iniciarExpedicao(base)
    expect(iniciarExpedicao(lutando, 2)).toBe(lutando)
    expect(iniciarExpedicao(concluirBatalha(lutando), 2).expedicao!.andar).toBe(2)
  })
  it('a chance de vencer cresce com o nível e não muda o jogo', () => {
    const e = { ...novoJogo(7, 0), maiorAndar: 9 }
    const copia = structuredClone(e)
    const forte = { ...e, alunos: e.alunos.map((a) => ({ ...a, nivel: 20 })) }
    expect(chanceDeVencer(e, 10)).toBeLessThan(0.2)
    expect(chanceDeVencer(forte, 10)).toBeGreaterThan(0.8)
    expect(chanceDeVencer(forte, 10)).toBe(chanceDeVencer(forte, 10))
    expect(e).toEqual(copia)
  })
  it('se só sobraram caídos no grupo, recomeça com todos curados em vez de perder na hora', () => {
    const base: EstadoJogo = { ...novoJogo(1, 0), maiorAndar: 6, parada: 3 }
    const venceu = { ...base, parada: 4, expedicao: { ...iniciarExpedicao(base).expedicao!, fase: 'venceu' as const, vidas: { 'heroi-quiteria': 0, 'aluno-1': 0, 'aluno-2': 0.6 } } }
    const soCaidos = seguir({ ...venceu, grupo: ['heroi-quiteria', 'aluno-1'] })
    expect(soCaidos.expedicao).toMatchObject({ andar: 4, fase: 'lutando', vidas: {} })
    expect(batalhaDaExpedicao(soCaidos.expedicao!).duracao).toBeGreaterThan(0)
    // Com alguém de pé, a descida continua e quem caiu segue caído.
    expect(seguir(venceu).expedicao).toMatchObject({ andar: 4, vidas: venceu.expedicao.vidas })
    // Quem acabou de entrar no grupo ainda não lutou e está inteiro.
    const novato = { ...base.alunos[1]!, id: 'novato' }
    expect(seguir({ ...venceu, alunos: [...venceu.alunos, novato], grupo: ['heroi-quiteria', 'novato'] }).expedicao!.vidas).toEqual(venceu.expedicao.vidas)
  })
})
