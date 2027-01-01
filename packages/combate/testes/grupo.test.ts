import { describe, expect, it } from 'vitest'
import { chanceDeVencer, criarSorte, gerarItem, grupoAtual, montarMelhorGrupo, novoJogo, recrutar, trocarNoGrupo, type EstadoJogo } from '../src/index.ts'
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
    const e = { ...base, alunos: [...base.alunos.map((a, i) => (i === 1 ? { ...a, equipamentos: { [tipo]: cajado } } : a)), novato] }
    const t = trocarNoGrupo(e, 'novato', 'aluno-1')
    expect(t.grupo).toEqual(['heroi-quiteria', 'novato', 'aluno-2'])
    expect(t.alunos.find((a) => a.id === 'novato')!.equipamentos[tipo]?.id).toBe('forte')
    expect(t.alunos.find((a) => a.id === 'aluno-1')!.equipamentos[tipo]).toBeUndefined()
    // Desfazer a troca devolve tudo.
    expect(trocarNoGrupo(t, 'aluno-1', 'novato')).toEqual(e)
    expect(trocarNoGrupo(e, 'heroi-quiteria', 'aluno-2').grupo).toEqual(['aluno-2', 'aluno-1', 'heroi-quiteria'])
    expect(trocarNoGrupo(e, 'novato', 'novato')).toBe(e)
  })
  it('o melhor grupo troca poder por defesa ou cura quando isso vence mais', () => {
    const RUNAS = { elementos: ['fogo', 'vento', null], runas: ['agua', 'agua', null], alquimia: ['agua', 'vida', null] } as const
    const base = { ...novoJogo(5, 0, 'icaro'), maiorAndar: 9 }
    const fortes = (['elementos', 'elementos', 'elementos', 'runas', 'alquimia'] as const).map((m, i) => aluno('forte-' + i, m, { nivel: i < 3 ? 12 : 11, runas: [...RUNAS[m]] }))
    const e = { ...base, alunos: [...base.alunos.map((a) => ({ ...a, nivel: 12 })), ...fortes], grupo: ['heroi-icaro', 'forte-0', 'forte-1', 'forte-2'] }
    const d = montarMelhorGrupo(e)
    expect(new Set(d.grupo).size).toBe(4)
    expect(chanceDeVencer(d, 10)).toBeGreaterThan(chanceDeVencer(e, 10))
    expect(grupoAtual(d).some((a) => a.materia === 'runas' || a.materia === 'alquimia')).toBe(true)
    expect(montarMelhorGrupo(d)).toBe(d)
  })
})
