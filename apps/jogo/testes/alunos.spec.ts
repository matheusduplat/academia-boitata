import { criarAluno, criarSorte, type Aluno, type HeroiId, type Materia } from '@boitata/combate'
import { arma, bracoDaArma, capa, outroBraco, pernaDaFrente, pernaDeTras, tronco } from '@/utility/cena/figuras/aluno/corpo'
import { cabeloDeTras, enfeiteDeTras, frente, rosto, tranca } from '@/utility/cena/figuras/aluno/cabeca'
import { visualDe } from '@/utility/cena/figuras/aluno/cores'
import { medir } from '@/utility/cena/figuras/aluno/pincel'
import { abrirCom, expect, irPara, partida, partidaComProva, test } from './apoio'

/** Medidas da ficha, onde o aluno aparece de corpo inteiro. */
const VITRINE = { largura: 240, altura: 270 }
const MATERIAS: Materia[] = ['runas', 'elementos', 'alquimia', 'invocacao', 'ilusao']
const HEROIS: [HeroiId, Materia][] = [['quiteria', 'alquimia'], ['zuri', 'runas'], ['tico', 'invocacao'], ['icaro', 'elementos'], ['selma', 'ilusao']]
const TODOS = [
  ...MATERIAS.flatMap((materia) => Array.from({ length: 24 }, (_, i) => ({ id: `aluno-${i + 1}`, nome: `Nome ${i}`, materia, escala: 2 }))),
  ...HEROIS.map(([h, materia]) => ({ id: `heroi-${h}`, nome: h, materia, escala: 2.04 })),
].flatMap((a) => [{ ...a, mestre: false }, { ...a, mestre: true }])

test('todo aluno e herói cabe na ficha, com arma, chapéu e coroa', () => {
  const penteados = new Set<number>()
  for (const a of TODOS) {
    const v = visualDe(a)
    penteados.add(v.penteado)
    const formas = [capa, cabeloDeTras, enfeiteDeTras, tranca, outroBraco, pernaDeTras, pernaDaFrente, tronco, rosto, frente, bracoDaArma, arma].flatMap((f) => f(v))
    expect(formas.map((f) => f.d).join(), a.id).not.toMatch(/NaN|undefined|Infinity/)
    const m = medir(formas)
    const k = a.escala * 1.62
    expect((70 - m.y) * k, `altura de ${a.id} em ${a.materia}`).toBeLessThanOrEqual(VITRINE.altura - 20)
    expect((29 - m.x) * k, `esquerda de ${a.id} em ${a.materia}`).toBeLessThanOrEqual(VITRINE.largura / 2)
    expect((m.x + m.w - 29) * k, `direita de ${a.id} em ${a.materia}`).toBeLessThanOrEqual(VITRINE.largura / 2)
  }
  expect(penteados.size).toBe(4)
})

test('parado, nenhuma arma cobre o rosto', async ({ page }) => {
  const caminhos = [...new Set(TODOS.flatMap((a) => arma(visualDe(a)).filter((f) => f.rampa).map((f) => f.d)))]
  const cobertos = await page.evaluate((lista) => {
    const svg = document.body.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'svg'))
    const p = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'))
    // Pontos dos dois olhos, do nariz e da boca.
    const rosto = [[27, 27], [31.5, 27], [34.6, 27], [38.4, 27], [36.5, 24.5], [36.5, 29.5], [34.5, 31], [31, 34], [35.5, 34]]
    return lista.filter((d) => { p.setAttribute('d', d); return rosto.some(([x, y]) => p.isPointInFill(new DOMPoint(x, y))) })
  }, caminhos)
  expect(cobertos).toEqual([])
})

const turma = (): Aluno[] => MATERIAS.map((m, i) => ({ ...criarAluno(`aluno-${i + 1}`, m, 6, criarSorte(i + 1)), nome: `Aluno ${i + 1}` }))

test('cada aluno tem seu retrato, e ele não muda ao reabrir o jogo', async ({ page }) => {
  const alunos = turma()
  await abrirCom(page, partida({ alunos, grupo: alunos.slice(0, 4).map((a) => a.id), maiorAndar: 12 }))
  await irPara(page, 'Alunos')
  const vistos = async () => {
    const r: string[] = []
    for (const a of alunos) {
      const img = page.getByRole('img', { name: `Retrato de ${a.nome}` }).first()
      await expect(img).toBeVisible()
      await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth), 'o retrato abriu').toBeGreaterThan(0)
      r.push((await img.getAttribute('src'))!)
    }
    return r
  }
  const antes = await vistos()
  expect(new Set(antes).size).toBe(5)
  await page.reload()
  await irPara(page, 'Alunos')
  expect(await vistos()).toEqual(antes)
})

test('a coroa de Mestre aparece no retrato', async ({ page }) => {
  const [a, ...resto] = partidaComProva().alunos
  await abrirCom(page, partida({ alunos: [a!, ...resto] }))
  await irPara(page, 'Alunos')
  const src = () => page.getByRole('img', { name: `Retrato de ${a!.nome}` }).first().getAttribute('src')
  const comum = await src()
  await page.evaluate((id) => {
    const chave = 'academia-boitata:teste'
    const s = JSON.parse(localStorage.getItem(chave)!)
    s.state.jogo.alunos.find((x: { id: string }) => x.id === id).mestre = true
    addEventListener('pagehide', () => localStorage.setItem(chave, JSON.stringify(s)))
  }, a!.id)
  await page.reload()
  await irPara(page, 'Alunos')
  expect((await src())!.length).toBeGreaterThan(comum!.length)
})
