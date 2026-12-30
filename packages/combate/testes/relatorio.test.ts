import { describe, expect, it } from 'vitest'
import { relatar, simularBatalha, type Aluno, type EspecieInimigo } from '../src/index.ts'
import { aluno } from './apoio.ts'

const lutar = (grupo: Aluno[], inimigos: EspecieInimigo[], andar: number, semente = 1, corrupcao = 0) => simularBatalha({ grupo, inimigos, andar, semente, corrupcao })

describe('relatório', () => {
  it('todo o dano nos inimigos tem dono, e a soma bate com a vida perdida', () => {
    const grupo = [aluno('g', 'runas', { runas: ['agua', 'agua', null] }), aluno('el', 'elementos', { runas: ['fogo', 'vento', null], mestre: true }), aluno('al', 'alquimia', { runas: ['agua', 'vida', null] }), aluno('inv', 'invocacao', { runas: ['vento', 'vento', null] })]
    for (let semente = 0; semente < 40; semente++) {
      const r = lutar(grupo, ['rato', 'caixote', 'rato'], 9, semente)
      const nosInimigos = r.eventos.reduce((s, e) => s + (e.tipo === 'dano' && !grupo.some((a) => e.alvo.endsWith(a.id)) ? e.valor : 0), 0)
      const { alunos } = relatar(r)
      expect(alunos.reduce((s, a) => s + a.dano, 0)).toBe(nosInimigos)
      expect(alunos).toHaveLength(4)
      expect(alunos.find((a) => a.id === 'g')!.escudo).toBeGreaterThan(0)
    }
  })
  it('quem cura recebe o crédito, e não quem foi curado', () => {
    const { alunos } = relatar(lutar([aluno('g', 'runas'), aluno('al', 'alquimia', { runas: ['vida', 'vida', null] })], ['rato', 'rato', 'rato'], 6))
    expect(alunos.find((a) => a.id === 'al')!.cura).toBeGreaterThan(0)
    expect(alunos.find((a) => a.id === 'g')!.cura).toBe(0)
  })
  it('a vitória não tem motivo de derrota', () => {
    const r = lutar([aluno('el', 'elementos', { nivel: 40 })], ['rato'], 1)
    expect(r.vitoria).toBe(true)
    expect(relatar(r).motivo).toBeUndefined()
  })
  it('a derrota aponta o que mais pesou', () => {
    const fraco = { nivel: 3 }
    const motivo = (...a: Parameters<typeof lutar>) => { const r = lutar(...a); expect(r.vitoria).toBe(false); return relatar(r).motivo!.tipo }
    const cura = aluno('al', 'alquimia', { ...fraco, runas: ['agua', 'vida', null] })
    const frente = aluno('g', 'runas', { ...fraco, runas: ['agua', 'agua', null] })
    expect(motivo([aluno('el', 'elementos', { ...fraco, runas: ['fogo', 'fogo', null] }), cura, frente], ['boitata'], 10, 2)).toBe('resistencia')
    expect(motivo([aluno('el', 'elementos', { ...fraco, runas: ['vento', 'vento', null] }), frente], ['boitata'], 10)).toBe('cura')
    expect(motivo([aluno('el', 'elementos', { ...fraco, runas: ['vento', 'vento', null] }), cura], ['mula'], 12)).toBe('defesa')
    expect(motivo([aluno('el', 'elementos', { ...fraco, runas: ['vento', 'vento', null] }), cura, frente], ['ipupiara'], 30)).toBe('forca')
  })
})
