import { describe, expect, it } from 'vitest'
import { criarSorte, gerarItem, montarMelhorGrupo, novoJogo, recrutar, trocarNoGrupo, type EstadoJogo } from '../src/index.ts'
import { aluno } from './apoio.ts'

describe('grupo', () => {
  it('matérias novas só abrem depois do andar certo', () => {
    const e: EstadoJogo = { ...novoJogo(1, 0), ouro: 9999 }
    expect(recrutar(e, 'invocacao')).toBe(e)
    expect(recrutar({ ...e, maiorAndar: 5 }, 'invocacao').alunos).toHaveLength(4)
    expect(recrutar({ ...e, maiorAndar: 5 }, 'ilusao').alunos).toHaveLength(3)
    expect(recrutar({ ...e, maiorAndar: 8 }, 'ilusao').alunos).toHaveLength(4)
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
