import { describe, expect, it } from 'vitest'
import {
  comprarRuna, custoRecrutar, seguir, xpDoAndar, construir, corrupcaoAoChegar, custoConstrucao, custoRuna, melhorarEquipado, precoDe, batalhaDaExpedicao, concluirBatalha, criarAluno, criarSorte, encaixarRuna, equipar, equiparMelhores, FEITICOS, feiticoDasRunas, gerarItem,
  iniciarExpedicao, melhoriasNaMochila, metaAtual, novoJogo, poderDeCombate, receberMeta, receberMetas, receberSoneca, recrutar, trocarNoGrupo, montarMelhorGrupo, renderAberto, ANDARES, HEROIS, localDo, RUNAS, simularBatalha, vender,
  type Aluno, type EspacosDeRuna, type EstadoJogo, type Materia, type Runa,
} from '../src/index.ts'

const aluno = (id: string, materia: Materia, extra: Partial<Aluno> = {}): Aluno =>
  ({ ...criarAluno(id, materia, 10, criarSorte(id.length)), traco: 'estudioso', ...extra })
const totalRunas = (e: EstadoJogo) => RUNAS.reduce((s, r) => s + e.runas[r], 0) + e.alunos.flatMap((a) => a.runas).filter(Boolean).length

describe('feitiços', () => {
  it('toda combinação de até três runas forma um feitiço', () => {
    const op: (Runa | null)[] = [null, ...RUNAS]
    for (const a of op) for (const b of op) for (const c of op) {
      const r = feiticoDasRunas([a, b, c])
      if (a || b || c) expect(r?.feitico.nome, `${a} ${b} ${c}`).toBeTruthy()
      else expect(r).toBeNull()
    }
    expect(new Set(FEITICOS.map((f) => f.id)).size).toBe(FEITICOS.length)
  })
  it('segue as receitas do documento em qualquer ordem', () => {
    const nome = (r: EspacosDeRuna) => feiticoDasRunas(r)!.feitico.nome
    expect(nome(['vento', 'fogo', null])).toBe('Tempestade de Brasas')
    expect(nome([null, 'vida', 'agua'])).toBe('Chuva de Cura')
    expect(nome(['sombra', 'fogo', 'fogo'])).toBe('Fogo-Fátuo Devorador')
  })
})

describe('batalha', () => {
  const grupo = [aluno('g', 'runas', { runas: ['agua', 'agua', null] }), aluno('el', 'elementos', { runas: ['fogo', 'vento', null] })]
  const entrada = { grupo, inimigos: localDo(8).inimigos, andar: 8, semente: 42 }

  it('é determinística', () => expect(simularBatalha(entrada)).toEqual(simularBatalha(entrada)))

  it('gera eventos coerentes com o resultado', () => {
    for (let semente = 0; semente < 200; semente++) {
      const r = simularBatalha({ ...entrada, semente })
      const vida = new Map(r.lutadores.map((l) => [l.id, l.vida]))
      let t = 0
      for (const ev of r.eventos) {
        expect(ev.t).toBeGreaterThanOrEqual(t)
        t = ev.t
        if (ev.tipo === 'acao') expect(vida.get(ev.autor), 'morto não age').toBeGreaterThan(0)
        if (ev.tipo === 'dano' || ev.tipo === 'cura') {
          expect(ev.vida).toBeGreaterThanOrEqual(0)
          expect(ev.vida).toBeLessThanOrEqual(r.lutadores.find((l) => l.id === ev.alvo)!.vidaMaxima)
          vida.set(ev.alvo, ev.vida)
        }
      }
      const vivos = (lado: string) => r.lutadores.filter((l) => l.lado === lado && vida.get(l.id)! > 0).length
      expect(r.vitoria).toBe(vivos('inimigos') === 0 && vivos('grupo') > 0)
    }
  })

  it('o Boitatá é imune a fogo', () => {
    const r = simularBatalha({ grupo: [aluno('x', 'elementos', { mestre: true })], inimigos: ['boitata'], andar: 10, semente: 3 })
    const fogo = r.eventos.filter((e) => e.tipo === 'dano' && e.alvo === 'boitata-0' && e.elemento === 'fogo')
    expect(fogo.every((e) => e.tipo === 'dano' && e.valor === 0)).toBe(true)
  })

  it('a aura é do Mestre com maior Poder de Combate e passa ao próximo quando ele cai', () => {
    const a = aluno('fraco', 'runas', { mestre: true })
    const b = aluno('forte', 'elementos', { mestre: true })
    expect(poderDeCombate(b)).toBeGreaterThan(poderDeCombate(a))
    let trocou = false
    for (let semente = 0; semente < 60; semente++) {
      const r = simularBatalha({ grupo: [a, b, aluno('c', 'alquimia')], inimigos: ['boitata', 'zelador'], andar: 10, semente })
      const auras = r.eventos.filter((e) => e.tipo === 'aura')
      expect(auras[0]).toMatchObject({ lider: 'forte', materia: 'elementos' })
      const queda = r.eventos.findIndex((e) => e.tipo === 'queda' && e.alvo === 'forte')
      if (queda >= 0 && !r.eventos.slice(0, queda).some((e) => e.tipo === 'queda' && e.alvo === 'fraco')) {
        expect(r.eventos[queda + 1]).toMatchObject({ tipo: 'aura', lider: 'fraco', materia: 'runas' })
        trocou = true
      }
    }
    expect(trocou).toBe(true)
  })

  it('a criatura da Invocação luta, cai e volta, e não segura a luta sozinha', () => {
    let voltou = 0, perdeuComCriatura = 0
    for (let semente = 0; semente < 80; semente++) {
      const r = simularBatalha({ grupo: [aluno('inv', 'invocacao', { runas: ['agua', 'vento', null] })], inimigos: ['caixote', 'vela', 'caixote'], andar: 8, semente })
      const c = r.lutadores.find((l) => l.dono === 'inv')!
      expect(c).toMatchObject({ lado: 'grupo', elemento: 'agua' })
      expect(Object.keys(r.vidas)).toEqual(['inv'])
      if (r.eventos.some((e) => e.tipo === 'invocar')) voltou++
      let viva = true
      for (const e of r.eventos) { if (e.tipo === 'queda' && e.alvo === c.id) viva = false; if (e.tipo === 'invocar') viva = true }
      if (!r.vitoria && viva) perdeuComCriatura++
    }
    expect(voltou).toBeGreaterThan(5)
    expect(perdeuComCriatura).toBeGreaterThan(0)
  })

  it('a Ilusão faz os inimigos errarem perto de 20% dos golpes, e só eles', () => {
    let erros = 0, golpes = 0
    for (let semente = 0; semente < 120; semente++) {
      const r = simularBatalha({ grupo: [aluno('g', 'runas'), aluno('il', 'ilusao')], inimigos: ['rato', 'caixote', 'rato'], andar: 6, semente })
      for (const e of r.eventos) {
        if (e.tipo === 'esquiva') { erros++; expect(['g', 'il']).toContain(e.alvo) }
        if (e.tipo === 'acao' && !['g', 'il'].includes(e.autor)) golpes += e.alvos.length
      }
    }
    expect(erros / golpes).toBeGreaterThan(0.15)
    expect(erros / golpes).toBeLessThan(0.25)
  })

  it('matérias novas só abrem depois do andar certo', () => {
    const e: EstadoJogo = { ...novoJogo(1, 0), ouro: 9999 }
    expect(recrutar(e, 'invocacao')).toBe(e)
    expect(recrutar({ ...e, maiorAndar: 5 }, 'invocacao').alunos).toHaveLength(4)
    expect(recrutar({ ...e, maiorAndar: 5 }, 'ilusao').alunos).toHaveLength(3)
    expect(recrutar({ ...e, maiorAndar: 8 }, 'ilusao').alunos).toHaveLength(4)
  })

  it('sem Mestre não há aura', () => expect(simularBatalha(entrada).eventos.some((e) => e.tipo === 'aura')).toBe(false))
})

describe('jogo', () => {
  it('trocas no meio da luta só valem na seguinte', () => {
    let e = iniciarExpedicao(novoJogo(1, 0))
    const antes = batalhaDaExpedicao(e.expedicao!)
    e = equipar({ ...e, itens: [gerarItem('i', 10, criarSorte(1))] }, 'aluno-1', 'i')
    e = encaixarRuna(e, 'aluno-2', 0, null)
    expect(batalhaDaExpedicao(e.expedicao!)).toEqual(antes)
    e = seguir(concluirBatalha(e))
    expect(e.expedicao!.grupo[0]!.equipamentos).toEqual(e.alunos[0]!.equipamentos)
    expect(e.expedicao!.grupo[1]!.runas[0]).toBeNull()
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

  it('heróis entram um por vitória, uma vez só, e usam o feitiço próprio', () => {
    const forte = novoJogo(1, 0)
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

  it('a cura age em qualquer aliado ferido, menos com a vida cheia', () => {
    const grupo = [aluno('g', 'runas'), aluno('al', 'alquimia', { runas: ['vida', 'vida', null] })]
    const r = simularBatalha({ grupo, inimigos: ['rato', 'rato'], andar: 3, semente: 5, vidas: { g: 0.95 } })
    const primeira = r.eventos.find((x) => x.tipo === 'acao' && x.autor === 'al')
    expect(primeira).toMatchObject({ feitico: true, alvos: ['g'] })
  })

  it('não cria nem perde runas ao encaixar', () => {
    let e = novoJogo(5, 0)
    const total = totalRunas(e)
    e = encaixarRuna(e, 'aluno-1', 2, 'vida')
    e = encaixarRuna(e, 'aluno-1', 0, 'fogo')
    e = encaixarRuna(e, 'aluno-2', 2, 'sombra') // não possui
    expect(totalRunas(e)).toBe(total)
    expect(e.alunos[1]!.runas[2]).toBeNull()
    expect(Object.values(e.runas).every((n) => n >= 0)).toBe(true)
  })

  it('equipar troca com a mochila e vender paga uma vez', () => {
    const [a, b] = [1, 2].map((n) => ({ ...gerarItem(`i${n}`, 5, criarSorte(n)), tipo: 'cajado' as const }))
    let e: EstadoJogo = { ...novoJogo(5, 0), itens: [a!, b!] }
    e = equipar(equipar(e, 'aluno-1', 'i1'), 'aluno-1', 'i2')
    expect(e.itens.map((i) => i.id)).toEqual(['i1'])
    const v = vender(e, ['i1'])
    expect(v.ouro).toBeGreaterThan(0)
    expect(vender(v, ['i1']).ouro).toBe(v.ouro)
  })

  it('equipar os melhores nunca piora o grupo nem perde itens', () => {
    for (let s = 1; s < 60; s++) {
      const itens = Array.from({ length: 9 }, (_, i) => gerarItem(`i${i}`, 1 + (i % 9), criarSorte(s * 50 + i)))
      const e: EstadoJogo = { ...novoJogo(s, 0), itens }
      const d = equiparMelhores(e)
      const soma = (x: EstadoJogo) => x.alunos.reduce((t, a) => t + poderDeCombate(a), 0)
      const usados = d.alunos.flatMap((a) => Object.values(a.equipamentos))
      expect(soma(d)).toBeGreaterThan(soma(e))
      expect([...d.itens, ...usados].map((i) => i!.id).sort()).toEqual(itens.map((i) => i.id).sort())
      expect(melhoriasNaMochila(d)).toBe(0)
    }
  })

  it('melhorar um item cobra, para em +5 e devolve metade na venda', () => {
    const item = gerarItem('i', 6, criarSorte(4))
    let e: EstadoJogo = equipar({ ...novoJogo(5, 0), ouro: 1e6, itens: [item] }, 'aluno-1', 'i')
    let gasto = 0
    for (let k = 0; k < 8; k++) { const antes = e.ouro; e = melhorarEquipado(e, 'aluno-1', item.tipo); gasto += antes - e.ouro }
    const fim = e.alunos[0]!.equipamentos[item.tipo]!
    expect(fim.melhoria).toBe(5)
    for (const [k, v] of Object.entries(item.bonus)) expect(fim.bonus[k as 'vida']).toBeCloseTo(v * 1.6, 0)
    expect(precoDe(fim)).toBe(Math.round(precoDe(item) + gasto / 2))
    expect(melhorarEquipado({ ...e, ouro: 0 }, 'aluno-1', item.tipo).ouro).toBe(0)
  })

  it('construções e runas compradas cobram o preço e têm limite', () => {
    let e: EstadoJogo = { ...novoJogo(5, 0), ouro: 1e6 }
    for (let k = 0; k < 9; k++) e = construir(e, 'laboratorio')
    expect(e.construcoes.laboratorio).toBe(5)
    expect(custoConstrucao(e, 'laboratorio')).toBeNull()
    expect(corrupcaoAoChegar(e.construcoes, 10)).toBeLessThan(corrupcaoAoChegar(novoJogo(5, 0).construcoes, 10))
    expect(comprarRuna(e, 'sombra')).toBe(e)
    const c = comprarRuna(e, 'agua')
    expect(c.runas.agua).toBe(e.runas.agua + 1)
    expect(c.ouro).toBe(e.ouro - custoRuna(e, 'agua'))
    expect(custoRuna(c, 'agua')).toBeGreaterThan(custoRuna(e, 'agua'))
    const pobre = { ...e, ouro: 0 }
    expect(comprarRuna(pobre, 'agua')).toBe(pobre)
  })

  it('cada meta paga uma vez, e só depois de cumprida', () => {
    const e = novoJogo(1, 0)
    expect(receberMeta(e, 'andar-3')).toBe(e)
    const pronta = { ...e, maiorAndar: 3 }
    expect(metaAtual(pronta)!.id).toBe('andar-3')
    const paga = receberMeta(pronta, 'andar-3')
    expect(paga.ouro).toBe(30)
    expect(paga.runas.agua).toBe(e.runas.agua + 1)
    expect(receberMeta(paga, 'andar-3')).toBe(paga)
    const todas = receberMetas({ ...e, maiorAndar: 5 })
    expect(todas.metas).toEqual(['andar-3', 'andar-5'])
    expect(todas.ouro).toBe(e.ouro + 90)
    expect(receberMetas(todas)).toBe(todas)
    expect(metaAtual(todas)!.id).toBe('feiticos-5')
  })

  it('a soneca exige andar vencido, tempo mínimo e tem teto de 8 horas', () => {
    const e = { ...novoJogo(5, 0), maiorAndar: 3 }
    expect(receberSoneca(novoJogo(5, 0), 1e7).ganho).toBeNull()
    expect(receberSoneca(e, 30_000).ganho).toBeNull()
    const h8 = receberSoneca(e, 8 * 3600_000)
    expect(receberSoneca(e, 80 * 3600_000).ganho).toEqual(h8.ganho)
    expect(h8.ganho!.noLimite).toBe(true)
    expect(receberSoneca(h8.estado, 8 * 3600_000).ganho).toBeNull()
  })
  it('a soneca rende metade do jogo aberto e não avança andares', () => {
    const e = { ...novoJogo(5, 0), maiorAndar: 6, parada: 7 }
    const aberto = renderAberto(e, 7200)
    const { estado, ganho } = receberSoneca(e, 7200_000)
    expect(ganho!.ouro).toBe(Math.round(aberto.ouro / 2))
    expect(ganho!.xp).toBe(Math.round(aberto.xp / 2))
    expect([estado.maiorAndar, estado.parada, estado.derrotas]).toEqual([6, 7, 0])
    expect(estado.ouro).toBe(e.ouro + ganho!.ouro)
    expect(totalRunas(estado)).toBe(totalRunas(e) + ganho!.runas.length)
    expect(ganho!.itens.length).toBeGreaterThanOrEqual(2)
    expect(ganho!.itens.length).toBeLessThanOrEqual(3)
    expect(ganho!.niveis.length).toBeGreaterThan(0)
  })
  it('a troca põe um no lugar do outro e passa os equipamentos melhores', () => {
    const cajado = gerarItem('forte', 9, criarSorte(1))
    const tipo = cajado.tipo
    const base = novoJogo(5, 0)
    const novato = aluno('novato', 'ilusao', { equipamentos: {} })
    const e = { ...base, alunos: [...base.alunos.map((a, i) => (i === 0 ? { ...a, equipamentos: { [tipo]: cajado } } : a)), novato] }
    const t = trocarNoGrupo(e, 'novato', 'aluno-1')
    expect(t.grupo).toEqual(['novato', 'aluno-2', 'aluno-3'])
    expect(t.alunos.find((a) => a.id === 'novato')!.equipamentos[tipo]?.id).toBe('forte')
    expect(t.alunos.find((a) => a.id === 'aluno-1')!.equipamentos[tipo]).toBeUndefined()
    // Desfazer a troca devolve tudo.
    expect(trocarNoGrupo(t, 'aluno-1', 'novato')).toEqual(e)
    expect(trocarNoGrupo(e, 'aluno-1', 'aluno-3').grupo).toEqual(['aluno-3', 'aluno-2', 'aluno-1'])
    expect(trocarNoGrupo(e, 'novato', 'novato')).toBe(e)
  })
  it('o melhor grupo tem quatro alunos, com Runas e Alquimia', () => {
    const base = novoJogo(5, 0)
    const fortes = (['ilusao', 'elementos', 'invocacao', 'elementos', 'runas'] as const).map((m, i) => aluno('forte-' + i, m))
    const e = montarMelhorGrupo({ ...base, alunos: [...base.alunos, ...fortes] })
    expect(new Set(e.grupo).size).toBe(4)
    expect(e.grupo).toContain('forte-4')
    expect(e.grupo).toContain('aluno-3')
    expect(montarMelhorGrupo(e)).toBe(e)
  })
})
