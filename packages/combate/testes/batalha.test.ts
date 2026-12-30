import { describe, expect, it } from 'vitest'
import { localDo, poderDeCombate, simularBatalha } from '../src/index.ts'
import { aluno } from './apoio.ts'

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
  it('o Boitatá resiste a fogo, mas sofre um pouco', () => {
    const r = simularBatalha({ grupo: [aluno('x', 'elementos', { mestre: true })], inimigos: ['boitata'], andar: 10, semente: 3 })
    const fogo = r.eventos.filter((e) => e.tipo === 'dano' && e.alvo === 'boitata-0' && e.elemento === 'fogo')
    expect(fogo.length).toBeGreaterThan(0)
    expect(fogo.every((e) => e.tipo === 'dano' && e.resistiu && e.valor > 0)).toBe(true)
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
  it('sem Mestre não há aura', () => expect(simularBatalha(entrada).eventos.some((e) => e.tipo === 'aura')).toBe(false))
  it('a cura age em qualquer aliado ferido, menos com a vida cheia', () => {
    const grupo = [aluno('g', 'runas'), aluno('al', 'alquimia', { runas: ['vida', 'vida', null] })]
    const r = simularBatalha({ grupo, inimigos: ['rato', 'rato'], andar: 3, semente: 5, vidas: { g: 0.95 } })
    const primeira = r.eventos.find((x) => x.tipo === 'acao' && x.autor === 'al')
    expect(primeira).toMatchObject({ feitico: true, alvos: ['g'] })
  })
})
