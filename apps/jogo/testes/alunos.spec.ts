import { criarAluno, criarHeroi, criarSorte, HEROI_IDS, HEROIS, type Aluno, type Materia } from '@boitata/combate'
import { moldeDe } from '@/utility/cena/figuras/aluno/molde'
import { medir } from '@/utility/cena/figuras/aluno/pincel'
import { abrirCom, expect, irPara, partida, test } from './apoio'

/** Medidas da ficha, onde o aluno aparece de corpo inteiro. */
const VITRINE = { largura: 240, altura: 270 }
const MATERIAS: Materia[] = ['runas', 'elementos', 'alquimia', 'invocacao', 'ilusao']
const ALUNOS = MATERIAS.flatMap((materia) => Array.from({ length: 24 }, (_, i) => ({ id: `aluno-${i + 1}`, nome: `Nome ${i}`, materia })))
const PROFESSORES = HEROI_IDS.map((h) => ({ id: `heroi-${h}`, nome: HEROIS[h].nome, materia: HEROIS[h].materia }))
const TODOS = [...ALUNOS, ...PROFESSORES].flatMap((a) => [{ ...a, mestre: false }, { ...a, mestre: true }])

test('todo aluno e professor cabe na ficha, com arma, chapéu e coroa', () => {
  for (const a of TODOS) {
    const { pecas, pes, escala, topo } = moldeDe(a)
    const formas = Object.values(pecas).flat()
    expect(formas.map((f) => f.d).join(), a.id).not.toMatch(/NaN|undefined|Infinity/)
    const m = medir(formas)
    const k = escala * 1.62
    expect((pes[1] - m.y) * k, `altura de ${a.id} em ${a.materia}`).toBeLessThanOrEqual(VITRINE.altura - 20)
    expect((pes[0] - m.x) * k, `esquerda de ${a.id} em ${a.materia}`).toBeLessThanOrEqual(VITRINE.largura / 2)
    expect((m.x + m.w - pes[0]) * k, `direita de ${a.id} em ${a.materia}`).toBeLessThanOrEqual(VITRINE.largura / 2)
    // Acima de 160 a cena o trataria como chefe.
    expect(topo * escala, `barra de ${a.id}`).toBeLessThanOrEqual(160)
  }
})

test('professor é adulto: do queixo aos pés, bem mais comprido que qualquer aluno', () => {
  const corpo = (a: (typeof ALUNOS)[number]) => { const { pes, escala } = moldeDe(a); return (pes[1] - 38) * escala }
  expect(Math.min(...PROFESSORES.map(corpo))).toBeGreaterThan(Math.max(...ALUNOS.map(corpo)) * 1.2)
})

test('parado, nenhuma arma cobre o rosto', async ({ page }) => {
  const caminhos = [...new Set(TODOS.flatMap((a) => moldeDe(a).pecas.arma!.filter((f) => f.rampa).map((f) => f.d)))]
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

test('cada aluno e professor tem seu retrato, e ele não muda ao reabrir o jogo', async ({ page }) => {
  const alunos = [...turma(), ...HEROI_IDS.map((h) => criarHeroi(h, 6))]
  await abrirCom(page, partida({ alunos, grupo: [...alunos.slice(0, 3).map((a) => a.id), 'heroi-zuri'], maiorAndar: 12 }))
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
  expect(new Set(antes).size).toBe(10)
  await page.reload()
  await irPara(page, 'Alunos')
  expect(await vistos()).toEqual(antes)
})

test('a coroa de Mestre aparece no retrato', async ({ page }) => {
  const alunos = [...turma(), criarHeroi('zuri', 6)]
  const a = alunos[0]
  await abrirCom(page, partida({ alunos, grupo: [a!.id, 'heroi-zuri'], maiorAndar: 12 }))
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
