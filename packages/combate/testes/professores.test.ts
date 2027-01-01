import { describe, expect, it } from 'vitest'
import {
  acertarGrupo, alternarNoGrupo, andarLiberado, batalhaDaExpedicao, chanceDeVencer, chegadas, concluirBatalha, concluirProva, criarHeroi, criarSorte, custoRecrutar, faltaNaTroca, faltaNoGrupo, gerarItem, grupoAtual, HEROIS, HEROI_IDS, iniciarExpedicao, iniciarProva, INICIOS,
  jogarEmSegundoPlano, MATERIAS, materiaLiberada, montarMelhorGrupo, nomeDoTraco, novoJogo, partidaValida, poderDeCombate, poderDoGrupo, receberSoneca, recrutar, seguir, trocarNoGrupo, type Aluno, type EstadoJogo, type HeroiId,
} from '../src/index.ts'
import { aluno, antiga, totalRunas } from './apoio.ts'

const certo = (e: EstadoJogo) => faltaNoGrupo(grupoAtual(e)) === null
const itensDe = (e: EstadoJogo) => [...e.itens, ...e.alunos.flatMap((a) => Object.values(a.equipamentos))].map((i) => i!.id).sort()
const comProfessores = (e: EstadoJogo, ids: HeroiId[], nivel = 5): EstadoJogo => ({ ...e, alunos: [...e.alunos, ...ids.map((h) => criarHeroi(h, nivel))] })

describe('jogo novo', () => {
  it.each(INICIOS)('com $id: o professor, um aluno da matéria dele e outro que completa, e a 4ª vaga por conquistar', ({ id }) => {
    const e = novoJogo(3, 0, id)
    const [professor, ...alunos] = grupoAtual(e)
    expect(professor).toMatchObject({ heroi: id, nivel: 1 })
    expect(alunos).toHaveLength(2)
    expect(alunos.every((a) => !a.heroi)).toBe(true)
    expect(alunos.map((a) => a.materia)).toContain(HEROIS[id].materia)
    expect(new Set(e.alunos.map((a) => a.materia)).size).toBe(2)
    expect(materiaLiberada(e, HEROIS[id].materia)).toBe(true)
    // Cada um começa com um feitiço diferente.
    expect(new Set(e.descobertos).size).toBe(3)
    expect(custoRecrutar(e)).toBe(150)
  })
  it.each(INICIOS)('com $id: vence o primeiro andar e chega ao quarto sem nenhum comando', ({ id }) => {
    for (let s = 1; s <= 20; s++) {
      let e = iniciarExpedicao(novoJogo(s, 0, id))
      e = concluirBatalha(e)
      expect(e.ultima!.vitoria, `semente ${s}`).toBe(true)
      for (let k = 0; k < 60 && e.maiorAndar < 4; k++) e = concluirBatalha(seguir(e))
      expect(e.maiorAndar, `semente ${s}`).toBeGreaterThanOrEqual(4)
      // O segundo professor espera na reserva: a 4ª vaga é de um aluno.
      expect(e.grupo).toHaveLength(3)
      expect(e.alunos.at(-1)!.heroi).toBe(INICIOS.find((i) => i.id === id)!.chegam[0])
    }
  })
  it('os outros quatro chegam sem repetir, o primeiro no andar 4, e nunca com mais de 6 andares de espera', () => {
    for (const { id } of INICIOS) {
      const lista = chegadas(id)
      expect(lista.map((c) => c.id).concat(id).sort()).toEqual([...HEROI_IDS].sort())
      const andares = [0, ...lista.map((c) => c.andar)]
      expect(andares[1]).toBe(4)
      for (let i = 1; i < andares.length; i++) expect(andares[i]! - andares[i - 1]!).toBeLessThanOrEqual(6)
    }
    // Quem já jogava continua com a ordem de antes.
    expect(chegadas()).toEqual([['quiteria', 4], ['zuri', 10], ['tico', 14], ['icaro', 17], ['selma', 20]].map(([id, andar]) => ({ id, andar })))
  })
  it('a matrícula não muda de preço para quem tem três alunos ou mais', () => {
    const com = (n: number) => custoRecrutar({ ...antiga(1), alunos: Array.from({ length: n }, (_, i) => aluno(`a${i}`, 'runas')) })
    expect([2, 3, 4, 5, 6, 7].map(com)).toEqual([150, 150, 300, 450, 600, 750])
  })
})

it('o traço concorda com a pessoa, e o salvo continua o mesmo', () => {
  expect(HEROI_IDS.map((h) => nomeDoTraco(criarHeroi(h, 1)))).toEqual(['Serena', 'Cautelosa', 'Corajoso', 'Estudioso', 'Gananciosa'])
  const [ela, ele] = ['Dandara', 'Bento'].map((nome) => aluno('a', 'runas', { nome, traco: 'sereno' }))
  expect([nomeDoTraco(ela!), nomeDoTraco(ele!), ela!.traco]).toEqual(['Serena', 'Sereno', 'sereno'])
})

describe('todo grupo tem um professor e algum aluno', () => {
  const base = comProfessores({ ...novoJogo(5, 0), maiorAndar: 20 }, ['zuri', 'tico'])

  it('o último professor e o último aluno não saem', () => {
    expect(alternarNoGrupo(base, 'heroi-quiteria')).toBe(base)
    const dupla = alternarNoGrupo(base, 'aluno-1')
    expect(dupla.grupo).toEqual(['heroi-quiteria', 'aluno-2'])
    expect(alternarNoGrupo(dupla, 'aluno-2')).toBe(dupla)
    expect(alternarNoGrupo(base, 'heroi-zuri'), 'um segundo professor não entra, mesmo com vaga').toBe(base)
  })
  it('a troca só acontece se o grupo continuar certo', () => {
    const reserva = { ...base, alunos: [...base.alunos, aluno('novato', 'ilusao')] }
    expect(trocarNoGrupo(reserva, 'heroi-quiteria', 'novato')).toBe(reserva)
    expect(faltaNaTroca(reserva, 'novato', 'heroi-quiteria')).toBe('professor')
    expect(trocarNoGrupo(reserva, 'heroi-quiteria', 'heroi-zuri').grupo[0]).toBe('heroi-zuri')
    expect(faltaNaTroca(reserva, 'aluno-1', 'heroi-zuri')).toBe('demais')
    expect(trocarNoGrupo(reserva, 'aluno-1', 'heroi-zuri')).toBe(reserva)
    const dupla = { ...reserva, grupo: ['heroi-quiteria', 'aluno-1'] }
    expect(faltaNaTroca(dupla, 'aluno-1', 'heroi-zuri')).toBe('aluno')
    expect(trocarNoGrupo(dupla, 'aluno-1', 'heroi-zuri')).toBe(dupla)
    expect(trocarNoGrupo(dupla, 'aluno-1', 'novato').grupo).toEqual(['heroi-quiteria', 'novato'])
  })
  it('o melhor grupo respeita a regra mesmo quando os mais fortes são todos do mesmo tipo', () => {
    const professores = comProfessores({ ...novoJogo(5, 0), maiorAndar: 29 }, ['zuri', 'tico', 'icaro', 'selma'], 30)
    const soProfessores = montarMelhorGrupo(professores)
    expect(grupoAtual(soProfessores).filter((a) => a.heroi)).toHaveLength(1)
    const fortes = MATERIAS.map((m, i) => aluno(`forte-${i}`, m, { nivel: 30 }))
    const soAlunos = montarMelhorGrupo({ ...base, alunos: [...base.alunos, ...fortes] })
    expect(grupoAtual(soAlunos).filter((a) => a.heroi)).toHaveLength(1)
    for (const e of [soProfessores, soAlunos]) {
      expect(certo(e)).toBe(true)
      expect(new Set(e.grupo).size).toBe(Math.min(4, 1 + e.alunos.filter((a) => !a.heroi).length))
      expect(montarMelhorGrupo(e)).toBe(e)
    }
  })
})

describe('montar o melhor grupo nunca piora', () => {
  it('não põe uma professora fraca no lugar de uma aluna forte só para ter defesa', () => {
    const fortes = (['elementos', 'alquimia', 'ilusao'] as const).map((m, i) => aluno(`forte-${i}`, m, { nivel: 40, runas: [['fogo', 'vento', null], ['agua', 'vida', null], ['vento', 'sombra', null]][i] as Aluno['runas'] }))
    const e: EstadoJogo = { ...antiga(1), maiorAndar: 19, alunos: [...fortes, criarHeroi('icaro', 7), criarHeroi('zuri', 7)], grupo: [...fortes.map((a) => a.id), 'heroi-icaro'] }
    const d = montarMelhorGrupo(e)
    expect(d.grupo).toEqual(expect.arrayContaining(fortes.map((a) => a.id)))
    expect(chanceDeVencer(d, 20)).toBeGreaterThanOrEqual(chanceDeVencer(e, 20))
  })
})

/** Quatro alunos bem treinados (no último andar, também vestidos), no menor nível que vence o andar, e professores que ficaram para trás na reserva. */
function veterana(andar: number, semente: number): EstadoJogo {
  const RUNAS_DE = { runas: ['agua', 'agua', null], elementos: ['fogo', 'vento', null], alquimia: ['agua', 'vida', null], ilusao: ['vento', 'sombra', null] } as const
  for (let nivel = 3; ; nivel++) {
    const alunos = (['runas', 'elementos', 'alquimia', 'ilusao'] as const).map((m, i) => aluno(`aluno-${i + 1}`, m, {
      nivel: Math.min(40, nivel), mestre: andar >= 20, runas: [...RUNAS_DE[m]],
      equipamentos: andar < 30 ? {} : Object.fromEntries((['cajado', 'manto', 'amuleto'] as const).map((tipo, k) => {
        for (let n = 0; ; n++) { const it = gerarItem(`${i}-${tipo}`, andar, criarSorte(semente * 997 + i * 50 + k * 7 + n)); if (it.tipo === tipo) return [tipo, it] }
      })),
    }))
    const ids = (['quiteria', 'zuri', 'tico', 'icaro'] as const).slice(0, 1 + (semente % 4))
    const e = { ...comProfessores({ ...antiga(semente), alunos }, [...ids], 1), grupo: alunos.map((a) => a.id), maiorAndar: andar - 1, parada: andar }
    if (nivel >= 40 || chanceDeVencer(e, andar) >= 0.9) return e
  }
}

describe('acerto de partidas antigas', () => {
  it.each([10, 20, 30])('veterano no andar %i: a chance de vencer não desaba, e o aluno mais forte fica', (andar) => {
    let desabaria = 0
    for (let s = 1; s <= 12; s++) {
      const e = veterana(andar, s)
      const d = acertarGrupo(e)
      const antes = chanceDeVencer(e, andar)
      expect(antes, 'o teste precisa de quem vencia').toBeGreaterThanOrEqual(0.5)
      expect(chanceDeVencer(d, andar), `semente ${s}`).toBeGreaterThanOrEqual(antes - 0.17)
      const forte = [...grupoAtual(e)].sort((a, b) => poderDeCombate(b) - poderDeCombate(a))[0]!
      expect(d.grupo).toContain(forte.id)
      // Ninguém desce de nível, e só quem entrou sobe.
      for (const a of e.alunos) {
        const depois = d.alunos.find((x) => x.id === a.id)!.nivel
        expect(depois).toBe(a.heroi && d.grupo.includes(a.id) ? Math.min(...grupoAtual(e).map((x) => x.nivel)) : a.nivel)
      }
      const semSubir = { ...d, alunos: d.alunos.map((a) => (a.heroi ? { ...a, nivel: 1 } : a)) }
      if (chanceDeVencer(semSubir, andar) < antes - 0.2) desabaria++
    }
    expect(desabaria, 'sem subir de nível, a chance desabaria').toBeGreaterThan(6)
  })
  const vestida = (e: EstadoJogo): EstadoJogo => ({ ...e, itens: [gerarItem('solto', 5, criarSorte(9))], alunos: e.alunos.map((a, i) => ({ ...a, nivel: 6 + i, xp: 10 + i, equipamentos: { manto: { ...gerarItem(`m${i}`, 5, criarSorte(i)), tipo: 'manto' as const } } })) })
  const quatro = (e: EstadoJogo, extra: Aluno) => ({ ...e, alunos: [...e.alunos, extra], grupo: [...e.grupo, extra.id] })
  /** Nada some: as mesmas pessoas com o mesmo nível, os mesmos itens e as mesmas runas. */
  const nadaSumiu = (antes: EstadoJogo, depois: EstadoJogo) => {
    expect(certo(depois)).toBe(true)
    for (const a of antes.alunos) {
      const b = depois.alunos.find((x) => x.id === a.id)!
      expect(b).toMatchObject({ nome: a.nome, xp: a.xp, runas: a.runas, mestre: a.mestre })
      // Só quem entrou pode ter subido, para acompanhar o grupo.
      if (antes.grupo.includes(a.id) || !depois.grupo.includes(a.id)) expect(b.nivel).toBe(a.nivel)
      else expect(b.nivel).toBeGreaterThanOrEqual(a.nivel)
    }
    expect(itensDe(depois)).toEqual(itensDe(antes))
    expect(depois.runas).toEqual(antes.runas)
    expect(depois.ouro).toBe(antes.ouro)
    expect(partidaValida(JSON.parse(JSON.stringify(depois)))).toBe(true)
    expect(acertarGrupo(depois), 'uma vez só').toBe(depois)
  }
  it('sem nenhum professor: a Quitéria chega no nível do grupo e ocupa a vaga', () => {
    const e = vestida(antiga(2))
    const d = acertarGrupo(e)
    nadaSumiu(e, d)
    expect(d.grupo).toEqual([...e.grupo, 'heroi-quiteria'])
    expect(d.alunos.at(-1)).toMatchObject({ heroi: 'quiteria', nivel: 6 })
    expect(totalRunas(d)).toBe(totalRunas(e) + 2)
    // Ela não chega de novo no andar 4.
    const depois = concluirBatalha(iniciarExpedicao({ ...d, maiorAndar: 9 }, 1))
    expect(depois.alunos.filter((a) => a.heroi)).toHaveLength(1)
  })
  it('quatro alunos e nenhum professor: ela entra no lugar de um só', () => {
    const e = quatro(vestida(antiga(2)), aluno('aluno-4', 'elementos', { nivel: 2 }))
    const d = acertarGrupo(e)
    nadaSumiu(e, d)
    expect(d.grupo).toContain('heroi-quiteria')
    expect(d.grupo.filter((id) => e.grupo.includes(id))).toHaveLength(3)
  })
  it('quatro alunos e professores na reserva: muda só uma pessoa', () => {
    const e = quatro(vestida(comProfessores(antiga(2), ['tico', 'zuri'], 9)), aluno('aluno-4', 'elementos', { nivel: 2 }))
    const d = acertarGrupo(e)
    nadaSumiu(e, d)
    expect(d.alunos).toHaveLength(e.alunos.length)
    expect(d.grupo.filter((id) => e.grupo.includes(id))).toHaveLength(3)
  })
  it('só professores no grupo: entra um aluno', () => {
    const ids: HeroiId[] = ['quiteria', 'zuri', 'tico', 'icaro']
    const cheio = { ...vestida(comProfessores(antiga(2), ids)), grupo: ids.map((h) => `heroi-${h}`) }
    const d = acertarGrupo(cheio)
    nadaSumiu(cheio, d)
    expect(d.grupo).toHaveLength(4)
    expect(grupoAtual(d).filter((a) => a.heroi)).toHaveLength(1)
    const dois = { ...cheio, grupo: cheio.grupo.slice(0, 2) }
    nadaSumiu(dois, acertarGrupo(dois))
  })
  it('dois professores no grupo: fica um, e o lugar do outro vai para um aluno da mesma matéria', () => {
    const base = vestida(comProfessores(antiga(2), ['quiteria', 'zuri'], 9))
    const e = { ...base, grupo: ['aluno-1', 'aluno-2', 'heroi-quiteria', 'heroi-zuri'] }
    const d = acertarGrupo(e)
    nadaSumiu(e, d)
    const materias = (x: EstadoJogo) => grupoAtual(x).map((a) => a.materia).sort()
    expect(materias(d)).toEqual(materias(e))
    expect(Math.min(...grupoAtual(d).map((a) => a.nivel))).toBeGreaterThanOrEqual(Math.min(...grupoAtual(e).map((a) => a.nivel)))
    // Com a academia lotada ninguém novo chega: entra alguém da reserva.
    const lotada = { ...e, alunos: [...e.alunos, ...Array.from({ length: 5 }, (_, i) => aluno(`extra-${i}`, 'ilusao'))] }
    const f = acertarGrupo(lotada)
    nadaSumiu(lotada, f)
    expect(f.alunos).toHaveLength(lotada.alunos.length)
  })
  it('grupo de uma pessoa, aluno ou professor: ganha companhia', () => {
    const sozinho = { ...vestida(antiga(2)), grupo: ['aluno-2'] }
    expect(acertarGrupo(sozinho).grupo).toEqual(['aluno-2', 'heroi-quiteria'])
    nadaSumiu(sozinho, acertarGrupo(sozinho))
    const professor = { ...vestida(comProfessores(antiga(2), ['zuri'])), grupo: ['heroi-zuri'] }
    expect(acertarGrupo(professor).grupo).toHaveLength(2)
    nadaSumiu(professor, acertarGrupo(professor))
  })
  it('sem nenhum aluno na academia, chega um', () => {
    const e = { ...antiga(2), alunos: [criarHeroi('zuri', 7)], grupo: ['heroi-zuri'] }
    nadaSumiu(e, acertarGrupo(e))
  })
  it('quem já está certo não muda em nada', () => {
    for (const { id } of INICIOS) { const e = novoJogo(4, 0, id); expect(acertarGrupo(e)).toBe(e) }
    const e = { ...comProfessores(antiga(2), ['quiteria', 'zuri']), grupo: ['aluno-3', 'heroi-zuri'] }
    expect(acertarGrupo(e)).toBe(e)
  })
  it('a luta e a prova em andamento terminam como estavam, e o grupo novo vale na seguinte', () => {
    const e = iniciarExpedicao(quatro(vestida(antiga(2)), aluno('aluno-4', 'elementos')))
    const d = acertarGrupo(e)
    expect(d.expedicao).toBe(e.expedicao)
    const [semAcerto, fim] = [concluirBatalha(e), concluirBatalha(d)]
    expect(fim.ultima).toEqual(semAcerto.ultima)
    // Quem lutou recebe a experiência, mesmo já estando na reserva.
    expect(fim.alunos.find((a) => a.id === 'aluno-3')!.xp).toBe(semAcerto.alunos.find((a) => a.id === 'aluno-3')!.xp)
    expect(seguir(fim).expedicao!.grupo.map((a) => a.id)).toEqual(d.grupo)

    const mestre = aluno('aluno-1', 'elementos', { nivel: 40, runas: ['vento', 'vento', null] })
    const emProva = iniciarProva({ ...antiga(2), alunos: antiga(2).alunos.map((a) => (a.id === mestre.id ? mestre : a)) }, 'aluno-1')
    expect(concluirProva(acertarGrupo(emProva)).alunos.find((a) => a.id === 'aluno-1')!.mestre).toBe(concluirProva(emProva).alunos.find((a) => a.id === 'aluno-1')!.mestre)
  })
})

it('por mais que se mexa, o grupo nunca fica sem professor, sem aluno, repetido ou grande demais', () => {
  const visto = { recusas: 0, montou: 0, matriculas: 0, chegadas: 0, trocas: 0, saidas: 0, provas: 0, acertos: 0 }
  for (let semente = 1; semente <= 240; semente++) {
    const sorte = criarSorte(semente * 131)
    const inicio = semente % 4
    let e: EstadoJogo = inicio < 3 ? novoJogo(semente, 0, INICIOS[inicio]!.id) : antiga(semente)
    if (inicio === 3) {
      // Uma partida antiga qualquer, com a formação que o jogador quisesse.
      e = comProfessores(e, HEROI_IDS.filter(() => sorte.chance(0.4)))
      e = { ...e, alunos: [...e.alunos, ...Array.from({ length: Math.floor(sorte.entre(0, 4)) }, (_, i) => aluno(`extra-${i}`, sorte.escolher(MATERIAS)))] }
      const fila = [...e.alunos].map((a) => [sorte.proximo(), a.id] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1])
      e = { ...e, grupo: fila.slice(0, 1 + Math.floor(sorte.entre(0, 4))) }
      if (!certo(e)) visto.acertos++
      e = acertarGrupo(e)
    }
    e = { ...e, ouro: 3000, maiorAndar: Math.floor(sorte.entre(0, 25)), alunos: e.alunos.map((a) => ({ ...a, nivel: Math.floor(sorte.entre(1, 30)) })) }
    for (let passo = 0; passo < 60; passo++) {
      const [a, b] = [sorte.escolher(e.alunos).id, sorte.escolher(e.alunos).id]
      const antes = e
      const itens = itensDe(e)
      const acao = Math.floor(sorte.entre(0, 9))
      if (acao <= 1) {
        e = alternarNoGrupo(e, a)
        if (e === antes) visto.recusas++
        else if (e.grupo.length < antes.grupo.length) visto.saidas++
      } else if (acao <= 3) { e = trocarNoGrupo(e, a, b); if (e !== antes) visto.trocas++; else if (faltaNaTroca(e, a, b)) visto.recusas++ }
      else if (acao === 4) { e = montarMelhorGrupo(e); if (e !== antes) visto.montou++; const fundo = andarLiberado(antes), [n, v] = [{ ...e, derrotas: 0 }, { ...antes, derrotas: 0 }].map((x) => chanceDeVencer(x, fundo)); expect(n, `semente ${semente}: piorou`).toBeGreaterThanOrEqual(v!); expect(montarMelhorGrupo(e), `semente ${semente}: já é o melhor`).toBe(e) }
      else if (acao === 5) { e = recrutar(e, sorte.escolher(MATERIAS)); if (e !== antes) visto.matriculas++ }
      else if (acao === 6) e = e.expedicao?.fase === 'lutando' ? concluirBatalha(e, batalhaDaExpedicao(e.expedicao)) : e.expedicao ? seguir(e) : iniciarExpedicao(e, 1)
      else if (acao === 7) { e = concluirProva(iniciarProva(e, a)); if (e !== antes) visto.provas++ }
      else e = sorte.chance(0.5) ? jogarEmSegundoPlano(e, 120).estado : receberSoneca(e, e.ultimaVez + 600_000).estado
      if (e.alunos.filter((x) => x.heroi).length > antes.alunos.filter((x) => x.heroi).length) visto.chegadas++

      const onde = `semente ${semente}, passo ${passo}, ação ${acao}`
      expect(faltaNoGrupo(grupoAtual(e)), onde).toBeNull()
      expect(new Set(e.grupo).size, onde).toBe(e.grupo.length)
      expect(e.grupo.length, onde).toBeLessThanOrEqual(4)
      expect(new Set(e.alunos.map((x) => x.id)).size, onde).toBe(e.alunos.length)
      expect(new Set(e.alunos.flatMap((x) => x.heroi ?? [])).size, onde).toBe(e.alunos.filter((x) => x.heroi).length)
      expect(antes.alunos.every((x) => e.alunos.some((y) => y.id === x.id && y.nivel >= x.nivel)), onde).toBe(true)
      if (acao <= 5) expect(itensDe(e), onde).toEqual(itens)
      expect(poderDoGrupo(grupoAtual(e))).toBeGreaterThan(0)
    }
  }
  // Um teste que nunca chega ao caso difícil não prova nada.
  for (const [nome, n] of Object.entries(visto)) expect(n, nome).toBeGreaterThan(20)
}, 60_000)
