import { describe, expect, it } from 'vitest'
import {
  avancar, decisaoAutomatica, proximoAndar, comprarRuna, construir, corrupcaoAoChegar, custoConstrucao, custoRuna, melhorarEquipado, precoDe, batalhaDaExpedicao, concluirBatalha, criarAluno, criarSorte, encaixarRuna, equipar, equiparMelhores, FEITICOS, feiticoDasRunas, gerarItem,
  iniciarExpedicao, melhoriasNaMochila, metaAtual, novoJogo, poderDeCombate, receberMeta, receberOffline, recuar, RUINA, RUNAS, simularBatalha, vender,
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
  const entrada = { grupo, inimigos: RUINA.inimigos[7]!, andar: 8, semente: 42 }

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

  it('sem Mestre não há aura', () => expect(simularBatalha(entrada).eventos.some((e) => e.tipo === 'aura')).toBe(false))
})

describe('jogo', () => {
  it('trocas durante a expedição só valem na próxima', () => {
    let e = iniciarExpedicao(novoJogo(1, 0))
    const antes = batalhaDaExpedicao(e.expedicao!)
    const item = gerarItem('i', 10, criarSorte(1))
    e = equipar({ ...e, itens: [item] }, 'aluno-1', 'i')
    e = encaixarRuna(e, 'aluno-2', 0, null)
    e = { ...e, taticas: { ...e.taticas, curarAbaixoDe: 5 } }
    expect(batalhaDaExpedicao(e.expedicao!)).toEqual(antes)
  })

  it('recuar guarda tudo; perder custa só metade do ouro', () => {
    let recuos = 0, derrotas = 0
    for (let s = 1; s < 80; s++) {
      const inicio = novoJogo(s, 0)
      let e = iniciarExpedicao({ ...inicio, taticas: { ...inicio.taticas, equiparSozinho: false } })
      while (e.expedicao) {
        const bolsa = e.expedicao.bolsa
        const n = concluirBatalha(e)
        if (!n.expedicao) {
          expect(n.relatorio!.desfecho).toBe('derrota')
          expect(n.ouro).toBe(Math.floor(bolsa.ouro / 2))
          expect(n.relatorio!.ouroPerdido).toBe(bolsa.ouro - n.ouro)
          expect(n.itens).toEqual(bolsa.itens)
          expect(n.relatorio!.runas).toEqual(bolsa.runas)
          derrotas++
          e = n
        } else if (s % 2 && n.expedicao.andar >= 2) {
          e = recuar(n)
          expect(e.ouro).toBe(n.expedicao.bolsa.ouro)
          expect(e.itens).toEqual(n.expedicao.bolsa.itens)
          recuos++
        } else e = avancar(n)
      }
    }
    expect(recuos).toBeGreaterThan(5)
    expect(derrotas).toBeGreaterThan(5)
  })

  it('a próxima expedição continua de onde parou, e o jogador pode escolher um andar liberado', () => {
    const base: EstadoJogo = { ...novoJogo(1, 0), maiorAndar: 6, parada: 4 }
    expect(iniciarExpedicao(base).expedicao!.andar).toBe(4)
    expect(iniciarExpedicao(base, 2).expedicao!.andar).toBe(2)
    expect(iniciarExpedicao(base, 10).expedicao!.andar).toBe(7)
    expect(iniciarExpedicao(base, 0).expedicao!.andar).toBe(1)
    const venceu = concluirBatalha(iniciarExpedicao({ ...base, alunos: base.alunos.map((a) => ({ ...a, nivel: 10 })) }, 2))
    const voltou = recuar(venceu)
    expect(voltou.parada).toBe(3)
    expect(iniciarExpedicao(voltou).expedicao!.andar).toBe(3)
    const perdeu = concluirBatalha(iniciarExpedicao(base, 7))
    expect(perdeu.relatorio!.desfecho).toBe('derrota')
    expect(perdeu.parada).toBe(7)
    expect(perdeu.treino).toEqual({ alvo: 7, faltam: 3, derrotas: 1 })
    expect(proximoAndar(perdeu)).toBe(6)
  })

  it('no automático, treina no andar anterior e volta a tentar sem nenhum comando', () => {
    let tentativas = 0
    for (let s = 1; s <= 12; s++) {
      let e = novoJogo(s, 0)
      const inicios: number[] = []
      for (let k = 0; k < 400 && e.maiorAndar < 10; k++) {
        const antes = e.treino
        e = iniciarExpedicao(e)
        inicios.push(e.expedicao!.andar)
        if (antes) expect(e.expedicao!.andar).toBe(antes.faltam > 0 ? antes.alvo - 1 : antes.alvo)
        while (e.expedicao) {
          e = concluirBatalha(e)
          if (!e.expedicao) break
          const d = decisaoAutomatica(e)
          expect(d).not.toBeNull()
          e = d === 'avancar' ? avancar(e) : recuar(e)
        }
        if (antes?.faltam === 0) tentativas++
      }
      expect(e.maiorAndar).toBeGreaterThanOrEqual(8)
    }
    expect(tentativas).toBeGreaterThan(5)
  })

  it('vestir achados não desfaz uma escolha manual do jogador', () => {
    const [forte, fraco, achado] = [9, 1, 5].map((n, k) => ({ ...gerarItem(`m${k}`, n, criarSorte(3)), tipo: 'manto' as const, bonus: { vida: n * 10 } }))
    const e: EstadoJogo = { ...novoJogo(1, 0), grupo: ['aluno-1'], itens: [forte!, fraco!] }
    const escolheu = equipar(e, 'aluno-1', fraco!.id)
    const d = equiparMelhores({ ...escolheu, itens: [...escolheu.itens, achado!] }, [achado!.id])
    expect(d.alunos[0]!.equipamentos.manto!.id).toBe(achado!.id)
    expect(d.itens.map((i) => i.id).sort()).toEqual([forte!.id, fraco!.id].sort())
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
  })

  it('ganho offline exige andar vencido, tempo mínimo e tem teto de 8 horas', () => {
    const e = { ...novoJogo(5, 0), maiorAndar: 3 }
    expect(receberOffline(novoJogo(5, 0), 1e7).ganho).toBeNull()
    expect(receberOffline(e, 30_000).ganho).toBeNull()
    const h8 = receberOffline(e, 8 * 3600_000)
    expect(receberOffline(e, 80 * 3600_000).ganho).toEqual(h8.ganho)
    expect(receberOffline(h8.estado, 8 * 3600_000).ganho).toBeNull()
  })
})
