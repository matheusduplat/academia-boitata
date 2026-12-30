import { describe, expect, it } from 'vitest'
import { feiticoDasRunas, FEITICOS, type EspacosDeRuna, type Runa, RUNAS } from '../src/index.ts'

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
