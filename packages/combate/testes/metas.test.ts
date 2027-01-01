import { describe, expect, it } from 'vitest'
import { acertarGrupo, concluirBatalha, iniciarExpedicao, INICIOS, metaAtual, METAS, novoJogo, receberMeta, receberMetas, type EstadoJogo } from '../src/index.ts'
import { antiga } from './apoio.ts'

describe('metas', () => {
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
  it('a meta de encontrar um professor só conta os das Ruínas, e quem já recebeu não recebe de novo', () => {
    const META = 'heroi'
    const pronta = (e: EstadoJogo) => receberMeta(e, META) !== e
    for (const { id, chegam } of INICIOS) {
      const e = { ...novoJogo(1, 0, id), maiorAndar: 4 }
      expect(pronta(e), id).toBe(false)
      const achou = concluirBatalha(iniciarExpedicao({ ...e, alunos: e.alunos.map((a) => ({ ...a, nivel: 20 })) }, 1))
      expect(achou.ultima!.heroi).toBe(chegam[0])
      const paga = receberMeta(achou, META)
      expect(paga.ouro).toBe(achou.ouro + 100)
      expect(receberMeta(paga, META)).toBe(paga)
    }
    // Quem ganhou a Quitéria no acerto recebe o prêmio no mesmo andar de antes.
    const acertada = acertarGrupo(antiga(1))
    expect(pronta({ ...acertada, maiorAndar: 3 })).toBe(false)
    expect(pronta({ ...acertada, maiorAndar: 4 })).toBe(true)
    expect(pronta({ ...acertada, maiorAndar: 4, metas: [META] })).toBe(false)
  })
  it('um Mestre de cada matéria só vira a meta atual depois do Ipupiara', () => {
    const ids = METAS.map((m) => m.id)
    expect(ids.indexOf('tres-mestres')).toBe(ids.indexOf('ipupiara') + 1)
    expect(metaAtual({ ...novoJogo(1, 0), metas: ids.slice(0, ids.indexOf('feiticos-15') + 1) })!.id).toBe('bonde')
    expect(new Set(ids).size).toBe(18)
  })
})
