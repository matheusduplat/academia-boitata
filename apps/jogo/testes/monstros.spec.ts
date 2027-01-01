import { batalhaDaProva, criarAluno, criarSorte, iniciarProva, MATERIAS, type Elemento, type EspecieInimigo, type Materia, type Runa } from '@boitata/combate'
import { desenharCriatura } from '@/utility/cena/figuras/criaturas'
import { desenharInimigo } from '@/utility/cena/figuras/monstros'
import { expect, partida, pintar, test } from './apoio'
import { abrir, ate, diferenca, foto, lutaCom, pose, semPintura, venceu } from './apoioCena'

const COMUNS: EspecieInimigo[] = ['rato', 'morcego', 'vela', 'caixote', 'zelador', 'gato', 'lampiao', 'cao', 'pedra', 'bonde', 'siri', 'gaivota', 'polvora', 'sentinela', 'capitao']
const ECOS: EspecieInimigo[] = ['eco-runas', 'eco-elementos', 'eco-alquimia', 'eco-invocacao', 'eco-ilusao']
const ELEMENTOS: Elemento[] = ['fogo', 'agua', 'vento', 'vida', 'sombra', 'neutro']
const FIGURAS = [...[...COMUNS, ...ECOS].map((e) => [e, () => desenharInimigo(e)] as const), ...ELEMENTOS.map((e) => [`raposinha de ${e}`, () => desenharCriatura(e)] as const)]

test.describe('medidas', () => {
  test.beforeAll(semPintura)
  test.afterAll(() => { for (const k of ['document', 'Path2D']) Reflect.deleteProperty(globalThis, k) })

  for (const [nome, desenhar] of FIGURAS) test(`${nome} cabe no lugar dele e volta à mesma pose`, () => {
    const f = desenhar()
    // A sombra no chão pode sobrar dos lados.
    if (f.raiz.children[0]!.children.length > 1) f.raiz.children[0]!.children[0]!.visible = false
    for (let t = 0; t < 12; t += 0.17) {
      f.quadro!(t)
      pose(f.raiz)
      const b = f.raiz.getBounds()
      // A barra de vida fica 14 acima da altura: nada do corpo pode sumir atrás dela por muito.
      expect(b.minY, `alto em ${t}`).toBeGreaterThan(-f.altura - 34)
      expect(b.minY, `altura sobrando em ${t}`).toBeLessThan(-f.altura + 30)
      expect(b.maxY, `chão em ${t}`).toBeLessThan(18)
      // Arma, asa e bigode podem passar, mas sem entrar no aluno da frente.
      expect(b.minX, `esquerda em ${t}`).toBeGreaterThan(-f.raio - 66)
    }
    f.quadro!(2)
    const medir = () => { pose(f.raiz); const { x, y, width, height } = f.raiz.getLocalBounds(); return [x, y, width, height].map((v) => Math.round(v * 100) / 100) }
    const parado = medir()
    const muda = (o: string, mexer: () => void, desfazer: () => void) => { mexer(); expect(medir(), o).not.toEqual(parado); desfazer(); expect(medir(), o).toEqual(parado) }
    muda('recuo', () => { f.braco!.rotation = 0.95 }, () => { f.braco!.rotation = 0 })
    muda('golpe', () => { f.braco!.rotation = -0.95 }, () => { f.braco!.rotation = 0 })
    muda('feitiço', () => { f.raiz.y = -12 }, () => { f.raiz.y = 0 })
    muda('queda', () => f.raiz.scale.set(1.22, 0.38), () => f.raiz.scale.set(1))
    muda('passo', () => f.passo!(1.2, 1), () => f.passo!(0, 0))
  })
})

const RUNA_DA_PROVA: Record<Materia, Runa> = { runas: 'agua', elementos: 'fogo', alquimia: 'vida', invocacao: 'vento', ilusao: 'sombra' }
/** Prova já começada, com um aluno forte o bastante para vencer o eco da matéria dele. */
function prova(materia: Materia) {
  const r = RUNA_DA_PROVA[materia]
  const aluno = criarAluno('aluno-1', materia, 60, criarSorte(1), [], [r, r, null])
  const base = partida({ maiorAndar: 10, parada: 1 })
  for (let semente = 1; semente < 500; semente++) {
    const e = iniciarProva({ ...base, expedicao: null, semente, alunos: base.alunos.map((a) => (a.id === aluno.id ? aluno : a)) }, aluno.id)
    if (e.prova && batalhaDaProva(e.prova).vitoria) return e
  }
  throw new Error('Nenhuma semente serve')
}

test.describe('com todos os efeitos', () => {
  test.use({ viewport: { width: 375, height: 812 }, contextOptions: { reducedMotion: 'no-preference' } })
  // O quinto e o nono andar de cada Ruína juntam quase todos.
  for (const andar of [5, 9, 15, 19, 25, 29]) test(`no andar ${andar}, os inimigos se mexem e lutam até cair`, async ({ page }) => {
    const erros: string[] = []
    page.on('pageerror', (e) => erros.push(e.message))
    await abrir(page, lutaCom(andar, andar, andar * 2 + 12, venceu))
    await page.clock.runFor(1800)
    await pintar(page)
    await page.clock.runFor(200)
    const antes = await foto(page)
    await page.clock.runFor(250)
    expect(await diferenca(page, antes, await foto(page))).toBeGreaterThan(20)
    await pintar(page, false)
    await ate(page, 'Vitória!', 120)
    expect(erros).toEqual([])
  })
  for (const materia of MATERIAS) test(`na Prova de ${materia}, o eco se mexe e luta até cair`, async ({ page }) => {
    const erros: string[] = []
    page.on('pageerror', (e) => erros.push(e.message))
    await abrir(page, prova(materia))
    await page.clock.runFor(4500)
    await pintar(page)
    await page.clock.runFor(200)
    const antes = await foto(page)
    await page.clock.runFor(250)
    expect(await diferenca(page, antes, await foto(page))).toBeGreaterThan(20)
    await pintar(page, false)
    await expect.poll(async () => { await page.clock.runFor(1000); return page.getByText('agora é Mestre!').count() }, { timeout: 60_000, intervals: [30] }).toBeGreaterThan(0)
    expect(erros).toEqual([])
  })
})
