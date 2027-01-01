import { Container } from 'pixi.js'
import { desenharBoitata } from '@/utility/cena/figuras/chefe/boitata'
import { desenharIpupiara } from '@/utility/cena/figuras/chefe/ipupiara'
import { desenharMula } from '@/utility/cena/figuras/chefe/mula'
import { expect, pintar, test } from './apoio'
import { abrir, ate, diferenca, foto, lutaCom, quando, venceu } from './apoioCena'

const CHEFES = [['Boitatá', 10, desenharBoitata], ['Mula sem Cabeça', 20, desenharMula], ['Ipupiara', 30, desenharIpupiara]] as const

/** Sem navegador não há onde pintar; para medir, basta o tamanho das peças. */
function semPintura() {
  const g = new Proxy({}, { get: () => () => {}, set: () => true })
  Object.assign(globalThis, { document: { createElement: () => ({ width: 0, height: 0, getContext: () => g }) }, Path2D: class {} })
}
const pose = (c: Container) => { c.onRender?.(null!); for (const f of c.children) pose(f) }

test.describe('medidas', () => {
  test.beforeAll(semPintura)
  test.afterAll(() => { for (const k of ['document', 'Path2D']) Reflect.deleteProperty(globalThis, k) })

  for (const [nome, , desenhar] of CHEFES) test(`${nome} parado não encosta em quem está à frente nem sai da tela`, () => {
    const f = desenhar()
    // Acima de 160 a cena o trata como figura grande; muito acima, a barra desceria para fora do palco.
    expect(f.altura).toBeGreaterThan(160)
    expect(f.altura).toBeLessThan(166)
    // A sombra no chão pode passar por baixo dos pés do aluno.
    f.raiz.children[0]!.children[0]!.visible = false
    for (let t = 0; t < 20; t += 0.17) {
      f.quadro!(t)
      pose(f.raiz)
      const b = f.raiz.getBounds()
      // Do centro do aluno da frente ao do chefe há 43 mais o raio. A caixa das chamas inclinadas tem uns 8 de sobra vazia.
      expect(b.minX, `esquerda em ${t}`).toBeGreaterThan(-f.raio - 20)
      expect(b.maxX, `direita em ${t}`).toBeLessThan(608 - (270 + 43 + f.raio))
      expect(b.minY, `alto em ${t}`).toBeGreaterThan(-290)
    }
  })

  for (const [nome, , desenhar] of CHEFES) test(`${nome} volta à mesma pose depois de golpe, feitiço e queda`, () => {
    const f = desenhar()
    f.quadro!(2)
    const medir = () => { pose(f.raiz); const { x, y, width, height } = f.raiz.getLocalBounds(); return [x, y, width, height].map((v) => Math.round(v * 100) / 100) }
    const parado = medir()
    const muda = (mexer: () => void, desfazer: () => void) => { mexer(); expect(medir()).not.toEqual(parado); desfazer(); expect(medir()).toEqual(parado) }
    for (const g of [0.95, -0.95]) muda(() => { f.braco!.rotation = g }, () => { f.braco!.rotation = 0 })
    muda(() => { f.raiz.y = -12 }, () => { f.raiz.y = 0 })
    muda(() => f.raiz.scale.set(1.22, 0.38), () => f.raiz.scale.set(1))
    muda(() => f.passo!(1.2, 1), () => f.passo!(0, 0))
  })
})

for (const [nome, andar] of CHEFES) test.describe(nome, () => {
  test.use({ viewport: { width: 375, height: 812 } })
  const jogo = () => lutaCom(andar, andar - 1, andar * 2 + 14, venceu)

  test('com menos animação fica parado, e a barra de vida corre abaixo dos pés', async ({ page }) => {
    await abrir(page, jogo())
    await ate(page, 'Chefe da Ruína', 5)
    await pintar(page)
    await page.clock.runFor(600)
    const cena = await foto(page)
    const barra = await page.evaluate(async (f) => {
      const i = new Image()
      i.src = `data:image/png;base64,${f}`
      await i.decode()
      const c = new OffscreenCanvas(i.width, i.height).getContext('2d')!
      c.drawImage(i, 0, 0)
      const { data } = c.getImageData(0, 0, i.width, i.height)
      const linhas = new Map<number, number>()
      for (let k = 0; k < data.length; k += 4) {
        // O vermelho da barra, mesmo escurecido pela borda do palco.
        const [r, g, b] = [data[k]!, data[k + 1]!, data[k + 2]!]
        if (r < 130 || Math.abs(g / r - 0.43) > 0.05 || Math.abs(g - b) > 12) continue
        const y = Math.floor(k / 4 / i.width)
        linhas.set(y, (linhas.get(y) ?? 0) + 1)
      }
      const [y, n] = [...linhas].sort((a, b) => b[1] - a[1])[0]!
      return { y: y / i.height, largura: n / i.width, grossura: [...linhas.values()].filter((v) => v > n * 0.8).length * (222 / i.height) }
    }, cena)
    // Os pés ficam a 302 de 360.
    expect(barra.y).toBeGreaterThan(302 / 360)
    expect(barra.y).toBeLessThan(0.97)
    expect(barra.largura).toBeGreaterThan(0.2)
    expect(barra.grossura, 'grossa o bastante para ler no celular').toBeGreaterThanOrEqual(4.5)
  })

  test.describe('com todos os efeitos', () => {
    test.use({ contextOptions: { reducedMotion: 'no-preference' } })
    test('está vivo na espera e luta até cair, sem erro na página', async ({ page }) => {
      await abrir(page, jogo())
      await ate(page, 'Chefe da Ruína', 5)
      await page.clock.runFor(2400)
      await pintar(page)
      await page.clock.runFor(200)
      const antes = await foto(page)
      await page.clock.runFor(250)
      expect(await diferenca(page, antes, await foto(page))).toBeGreaterThan(20)
      await pintar(page, false)
      await ate(page, 'Vitória!', 120)
      expect(await quando(page, 'Vitória!')).not.toBeNull()
    })
  })
})
