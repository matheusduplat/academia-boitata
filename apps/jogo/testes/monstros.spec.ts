import type { EspecieInimigo } from '@boitata/combate'
import { desenharInimigo } from '@/utility/cena/figuras/monstros'
import { expect, pintar, test } from './apoio'
import { abrir, ate, diferenca, foto, lutaCom, pose, semPintura, venceu } from './apoioCena'

const COMUNS: EspecieInimigo[] = ['rato', 'morcego', 'vela', 'caixote', 'zelador', 'gato', 'lampiao', 'cao', 'pedra', 'bonde', 'siri', 'gaivota', 'polvora', 'sentinela', 'capitao']

test.describe('medidas', () => {
  test.beforeAll(semPintura)
  test.afterAll(() => { for (const k of ['document', 'Path2D']) Reflect.deleteProperty(globalThis, k) })

  for (const especie of COMUNS) test(`${especie} cabe no lugar dele e volta à mesma pose`, () => {
    const f = desenharInimigo(especie)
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
})
