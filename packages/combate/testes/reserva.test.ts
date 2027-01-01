import { expect, test } from 'vitest'
import { batalhaDaExpedicao, concluirBatalha, criarAluno, criarSorte, ganharXp, iniciarExpedicao, novoJogo, receberSoneca } from '../src/index.ts'

const base = novoJogo(7, 0)
const extra = { ...criarAluno('aluno-90', 'ilusao', 1, criarSorte(3)), traco: 'corajoso' as const }
const e = { ...base, alunos: [...base.alunos, extra] }

test('quem está na reserva ganha metade da experiência da luta, e o grupo continua ganhando tudo', () => {
  const x = iniciarExpedicao(e)
  const fim = concluirBatalha(x, batalhaDaExpedicao(x.expedicao!))
  const { xp } = fim.ultima!
  expect(xp).toBeGreaterThan(0)
  for (const a of e.alunos) {
    const certo = ganharXp(a, e.grupo.includes(a.id) ? xp : xp / 2)
    expect(fim.alunos.find((b) => b.id === a.id)).toMatchObject({ nivel: certo.nivel, xp: certo.xp })
  }
})

test('a reserva também aprende no Modo Soneca, e o aviso conta quantos subiram', () => {
  const s = { ...e, maiorAndar: 3, parada: 4, ultimaVez: 0 }
  const { estado, ganho } = receberSoneca(s, 8 * 3600 * 1000)
  expect(estado.alunos.find((a) => a.id === extra.id)).toMatchObject({ nivel: ganharXp(extra, ganho!.xp / 2).nivel })
  expect(ganho!.reserva).toBe(1)
  expect(ganho!.niveis.some((n) => n.nome === extra.nome)).toBe(false)
})
