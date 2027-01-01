import { describe, expect, it } from 'vitest'
import {
  alternarNoGrupo, chegadas, CHANCE_DE_ALUNO, concluirBatalha, conselhoPara, contratarProfessor, criarHeroi, criarSorte, equiparMelhores, faltaNoGrupo, gerarItem, grupoAtual, iniciarExpedicao, MAXIMO_ALUNOS, matriculados,
  novoJogo, podeMatricular, professoresPorVir, recrutar, trocarNoGrupo, usarFeitico, acharAluno, type EstadoJogo, type Motivo,
} from '../src/index.ts'
import { aluno } from './apoio.ts'

const perdeu = (tipo: Motivo, e: Partial<EstadoJogo> = {}): EstadoJogo => ({
  ...novoJogo(3, 0, 'icaro'), maiorAndar: 9, parada: 10, derrotas: 1, ...e, ultima: { andar: 10, vitoria: false, ouro: 0, xp: 0, itens: [], runas: [], relatorio: { alunos: [], motivo: { tipo, texto: '' } } },
})

describe('conselho depois da derrota', () => {
  it('sem ninguém de Runas: matricula, depois cuida do feitiço, e então o problema some', () => {
    let e = perdeu('defesa', { ouro: 150 })
    expect(conselhoPara(e)).toMatchObject({ tipo: 'matricular', materia: 'runas', custo: 150 })
    e = recrutar(e, 'runas')
    const c = conselhoPara(e)
    expect(c).toMatchObject({ tipo: 'feitico', aluno: { materia: 'runas' } })
    expect(conselhoPara({ ...e, alunos: e.alunos.map((a) => (a.materia === 'runas' ? { ...a, runas: ['agua', null, null] } : a)) })?.tipo).not.toBe('feitico')
  })
  it('com alguém de Runas na reserva, oferece o mais forte, e aceitar mantém a regra e a cura', () => {
    const base = perdeu('defesa')
    const e = { ...base, alunos: [...base.alunos, aluno('forte', 'elementos', { nivel: 20 }), aluno('fraco-r', 'runas', { nivel: 3 }), aluno('forte-r', 'runas', { nivel: 12 })], grupo: [...base.grupo, 'forte'] }
    const c = conselhoPara(e)
    if (c?.tipo !== 'trocar') throw new Error('devia trocar')
    expect(c.entra.id).toBe('forte-r')
    // O único da Alquimia não sai, nem o mais forte.
    expect(c.sai).toMatchObject({ materia: 'elementos' })
    expect(c.sai!.id).not.toBe('forte')
    const d = trocarNoGrupo(e, c.sai!.id, c.entra.id)
    expect(d).not.toBe(e)
    expect(faltaNoGrupo(grupoAtual(d))).toBeNull()
    const comVaga = { ...e, grupo: base.grupo }
    const v = conselhoPara(comVaga)
    expect(v).toMatchObject({ tipo: 'trocar', entra: { id: 'forte-r' } })
    expect(v).not.toHaveProperty('sai')
    expect(alternarNoGrupo(comVaga, 'forte-r').grupo).toContain('forte-r')
  })
  it('contra quem resiste, sugere um feitiço conhecido que não perde força', () => {
    const e = perdeu('resistencia', { descobertos: ['fogo+fogo', 'agua+vento', 'fogo+vento'], runas: { fogo: 2, agua: 2, vento: 2, vida: 0, sombra: 0 } })
    const c = conselhoPara(e)
    if (c?.tipo !== 'feitico' || !c.feitico) throw new Error('devia ter feitiço')
    expect(c.feitico.id).toBe('agua+vento')
    expect(usarFeitico(e, c.aluno.id, c.feitico.id)).not.toBe(e)
  })
  it('todo motivo tem um conselho que dá para seguir, e sem derrota não há nenhum', () => {
    for (const m of ['resistencia', 'corrupcao', 'cura', 'defesa', 'quase', 'forca'] as const) {
      expect(conselhoPara(perdeu(m)), m).not.toBeNull()
      expect(conselhoPara({ ...perdeu(m), derrotas: 0 })).toBeNull()
    }
    expect(conselhoPara(perdeu('corrupcao', { ouro: 9999 }))).toMatchObject({ tipo: 'construir' })
    expect(conselhoPara(perdeu('forca', { itens: [gerarItem('i', 9, criarSorte(1))] }))).toMatchObject({ tipo: 'equipar' })
    expect(conselhoPara(perdeu('forca'))).toMatchObject({ tipo: 'treinar', andar: 7 })
  })
})

describe('quem chega à academia', () => {
  it('a chance de achar um aluno é a anunciada, só em vitória e só enquanto há lugar', () => {
    const e = { ...novoJogo(1, 0), ultima: perdeu('forca').ultima }
    let achados = 0
    for (let s = 1; s <= 20_000; s++) if (acharAluno(e, criarSorte(s * 7919)) !== e) achados++
    expect(achados / 200).toBeGreaterThan(CHANCE_DE_ALUNO * 0.75)
    expect(achados / 200).toBeLessThan(CHANCE_DE_ALUNO * 1.25)
    let cheia = e
    while (matriculados(cheia) < MAXIMO_ALUNOS) cheia = { ...cheia, alunos: [...cheia.alunos, aluno(`x${cheia.alunos.length}`, 'runas')] }
    for (let s = 1; s <= 2000; s++) expect(acharAluno(cheia, criarSorte(s * 7919))).toBe(cheia)
  })
  it('quem foi achado entra pela vitória, uma vez, com o resultado dizendo quem é', () => {
    let achou = 0
    for (let s = 1; s <= 600; s++) {
      const e = concluirBatalha(iniciarExpedicao(novoJogo(s, 0)))
      if (!e.ultima!.aluno) { expect(e.alunos).toHaveLength(3); continue }
      achou++
      expect(e.ultima!.vitoria).toBe(true)
      expect(e.alunos.at(-1)!.id).toBe(e.ultima!.aluno)
      expect(faltaNoGrupo(grupoAtual(e))).toBeNull()
    }
    expect(achou).toBeGreaterThan(0)
  })
  it('chamar um professor cobra uma vez, e ele não chega de novo', () => {
    const e = { ...novoJogo(1, 0), ouro: 5000 }
    const [p] = professoresPorVir(e)
    const d = contratarProfessor(e, p!.id)
    expect(d.ouro).toBe(5000 - p!.custo)
    expect(d.grupo).toEqual(e.grupo)
    expect(contratarProfessor(d, p!.id)).toBe(d)
    expect(contratarProfessor({ ...e, ouro: p!.custo - 1 }, p!.id)).toEqual({ ...e, ouro: p!.custo - 1 })
    expect(professoresPorVir(d)).toHaveLength(chegadas(e.inicial).length - 1)
    // Com vaga no grupo e só professor na reserva, a matrícula continua sugerida.
    expect(podeMatricular(d)).toBe(true)
    expect(podeMatricular({ ...d, alunos: [...d.alunos, aluno('r', 'runas')] })).toBe(false)
    expect(criarHeroi(p!.id, 1).heroi).toBe(p!.id)
  })
})

it('achado não tira equipamento de ninguém sem o jogador deixar, mas ocupa lugar vazio', () => {
  const [fraco, forte] = [2, 20].map((n, i) => ({ ...gerarItem(`i${i}`, n, criarSorte(5)), tipo: 'manto' as const }))
  const base = novoJogo(1, 0)
  const e: EstadoJogo = { ...base, alunos: base.alunos.map((a) => ({ ...a, equipamentos: { manto: { ...fraco!, id: a.id } } })), itens: [forte!] }
  expect(equiparMelhores(e, ['i1'])).toBe(e)
  expect(equiparMelhores({ ...e, equiparSozinho: true }, ['i1']).itens.map((i) => i.id)).not.toContain('i1')
  // O botão continua fazendo tudo de uma vez.
  expect(equiparMelhores(e).itens.map((i) => i.id)).not.toContain('i1')
  const comVazio = { ...e, alunos: e.alunos.map((a, i) => (i ? a : { ...a, equipamentos: {} })) }
  expect(equiparMelhores(comVazio, ['i1']).alunos[0]!.equipamentos.manto?.id).toBe('i1')
})
