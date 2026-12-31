import { describe, expect, it } from 'vitest'
import { ANDARES, criarSorte, gerarItem, NOME_RARIDADE } from '../src/index.ts'

describe('itens', () => {
  it('no mesmo andar, o chefe nunca dá raridade pior que uma luta comum, e na média é melhor', () => {
    const ordem = Object.keys(NOME_RARIDADE)
    for (let andar = 1; andar <= ANDARES; andar++) {
      let ganho = 0
      for (let s = 0; s < 300; s++) {
        const [comum, chefe] = [false, true].map((c) => ordem.indexOf(gerarItem('i', andar, criarSorte(s * 31 + andar), c).raridade))
        expect(chefe, `andar ${andar}`).toBeGreaterThanOrEqual(comum!)
        ganho += chefe! - comum!
      }
      expect(ganho, `andar ${andar}`).toBeGreaterThan(0)
    }
  })
})
