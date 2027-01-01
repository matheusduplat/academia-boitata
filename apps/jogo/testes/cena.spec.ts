import type { EstadoJogo } from '@boitata/combate'
import type { Page } from '@playwright/test'
import { expect, pintar, test } from './apoio'
import { abrir, achadoDe, ate, diferenca, eventosDe, foto, lutaCom, quando, rende, venceu } from './apoioCena'

/** A configuração geral pede menos animação; aqui os efeitos precisam estar ligados. */
test.use({ contextOptions: { reducedMotion: 'no-preference' } })
test.slow()

const CHEFE = 'Chefe da Ruína'
/** Segundos entre o começo da luta na tela e o "Vitória!", só pelas regras. */
function duracaoCerta(e: EstadoJogo) {
  const ev = eventosDe(e)
  return 2.1 + ev.at(-1)!.t + 1.1 - ev.find((x) => x.tipo === 'acao')!.t
}
const correr = async (page: Page, inicio: number, segundos: number) => {
  const falta = Math.round(inicio + segundos * 1000 - await page.evaluate(() => performance.now()))
  expect(falta, 'o teste chegou tarde ao instante que queria ver').toBeGreaterThan(0)
  await pintar(page)
  await page.clock.runFor(falta)
}
const visivel = (page: Page, sim: boolean) => page.evaluate((s) => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (s ? 'visible' : 'hidden') })
  document.dispatchEvent(new Event('visibilitychange'))
}, sim)
const parada = async (page: Page) => { await pintar(page); await page.clock.runFor(40); const antes = await foto(page); await page.clock.runFor(160); const d = await diferenca(page, antes, await foto(page)); return d < 10 }

test('o chefe é apresentado pelo nome, no lugar do número do andar', async ({ page }) => {
  await abrir(page, lutaCom(10, 9, 40, venceu))
  await ate(page, CHEFE, 5)
  expect(await quando(page, 'Boitatá')).not.toBeNull()
  expect(await quando(page, 'Andar 10')).toBeNull()
  await expect(page.getByRole('img', { name: 'contra o chefe: Boitatá' })).toBeVisible()
})

test('um andar comum não ganha apresentação', async ({ page }) => {
  await abrir(page, lutaCom(9, 9, 40, venceu))
  await ate(page, 'Andar 9', 5)
  await page.clock.runFor(1_000)
  expect(await quando(page, CHEFE)).toBeNull()
})

for (const [nome, maiorAndar, some] of [['na primeira vez fica até o fim da caminhada', 9, false], ['contra chefe já vencido é mais curta', 10, true]] as const) {
  test(`a apresentação ${nome}`, async ({ page }) => {
    // Sem movimento, a única coisa que muda antes do primeiro golpe é a faixa com o nome.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await abrir(page, lutaCom(10, maiorAndar, 40, venceu))
    await ate(page, CHEFE, 5)
    const t = (await quando(page, CHEFE))!
    await correr(page, t, 1.4)
    const meio = await foto(page)
    // Antes de 2 s: o primeiro quadro pode valer até 0,1 s, e o golpe sai logo depois da caminhada.
    await correr(page, t, 1.9)
    const d = await diferenca(page, meio, await foto(page))
    expect(d < 10, 'a faixa já tinha saído').toBe(some)
  })
}

for (const calma of ['no-preference', 'reduce'] as const) {
  test(`a luta contra o chefe dura o que as regras mandam (${calma === 'reduce' ? 'menos animação' : 'todos os efeitos'})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: calma })
    const jogo = lutaCom(10, 9, 40, venceu)
    await abrir(page, jogo)
    await ate(page, 'Vitória!', 90)
    const passou = ((await quando(page, 'Vitória!'))! - (await quando(page, CHEFE))!) / 1000
    expect(Math.abs(passou - duracaoCerta(jogo)), `durou ${passou}`).toBeLessThan(0.12) // o primeiro quadro pode valer até 0,1 s
  })
}

test.describe('achados', () => {
  /** Anota as notas pedidas ao navegador, para saber qual som tocou. */
  const ouvir = (page: Page) => page.addInitScript(() => {
    const notas: number[] = Object.assign(window, { notas: [] as number[] }).notas
    window.OscillatorNode = class extends OscillatorNode { constructor(c: BaseAudioContext, o?: OscillatorOptions) { super(c, o); notas.push(Math.round(o?.frequency ?? 0)) } }
  })
  /** Nota aguda que só os sons do épico e do lendário têm. */
  const tocouEpico = (page: Page) => page.evaluate(() => (window as unknown as { notas: number[] }).notas.includes(3136))

  for (const raridade of ['lendario', 'epico', 'raro', 'incomum'] as const) {
    test(`item ${raridade}`, async ({ page }) => {
      const jogo = lutaCom(17, 25, 60, rende(raridade))
      const nome = achadoDe(jogo)
      await ouvir(page)
      await abrir(page, jogo)
      await page.keyboard.press('Shift')
      await ate(page, { lendario: `Lendário: ${nome}`, epico: `Épico: ${nome}`, raro: `Raro: ${nome}`, incomum: nome }[raridade], 90)
      expect(await tocouEpico(page)).toBe(raridade === 'epico' || raridade === 'lendario')
      if (process.env.FOTOS) { await page.clock.runFor(500); await page.screenshot({ path: `${process.env.FOTOS}/festa-${raridade}-${test.info().project.name}.png` }) }
      // A festa atravessa o começo da luta seguinte sem quebrar nada.
      await page.clock.runFor(4_000)
    })
  }

  test('achado antes do chefe continua à vista enquanto o nome dele aparece', async ({ page }) => {
    // Sem movimento, depois que o chefe surge só a festa do andar anterior ainda pode mudar na tela.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await abrir(page, lutaCom(9, 8, 60, rende('epico')))
    await ate(page, CHEFE, 90)
    const t = (await quando(page, CHEFE))!
    await correr(page, t, 0.4)
    const com = await foto(page)
    await correr(page, t, 1.5)
    expect(await diferenca(page, com, await foto(page)), 'a festa já tinha sumido').toBeGreaterThan(100)
  })

  test('com a aba escondida, nada é escrito na cena', async ({ page }) => {
    await abrir(page, lutaCom(5, 25, 60, venceu))
    await ate(page, 'Andar 5', 5)
    await visivel(page, false)
    await page.clock.runFor(60_000)
    const ouro = () => page.evaluate(() => window.escritos.filter((e) => e.texto.endsWith('de ouro')).length)
    expect(await ouro()).toBe(0)
    await visivel(page, true)
    await page.clock.runFor(200)
    expect(await ouro(), 'na volta, só a última luta').toBeLessThanOrEqual(1)
  })

  test('com menos animação, o épico continua anunciado', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const jogo = lutaCom(17, 25, 60, rende('epico'))
    await abrir(page, jogo)
    await ate(page, `Épico: ${achadoDe(jogo)}`, 90)
  })
})

test('ligar e desligar vale na hora, no meio da luta', async ({ page }) => {
  await abrir(page, lutaCom(9, 9, 40, venceu))
  await ate(page, 'Andar 9', 5)
  const t = (await quando(page, 'Andar 9'))!
  await correr(page, t, 0.6)
  expect(await parada(page), 'o grupo caminha').toBe(false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // O navegador avisa a troca no tempo dele, e não no do relógio do teste.
  await expect(page.locator('html[data-menos-animacao]')).toBeAttached()
  await page.clock.runFor(100)
  expect(await parada(page), 'a cena sossega').toBe(true)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('html:not([data-menos-animacao])')).toBeAttached()
  await page.clock.runFor(50)
  expect(await parada(page), 'chamas e poeira voltam').toBe(false)
})

test('a escolha do jogador vale mais que a do sistema', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('academia-boitata-animacao', JSON.stringify({ version: 0, state: { escolha: true } })))
  await abrir(page, lutaCom(9, 9, 40, venceu))
  await ate(page, 'Andar 9', 5)
  await correr(page, (await quando(page, 'Andar 9'))!, 0.6)
  expect(await parada(page)).toBe(true)
})

test('sair da aba na apresentação e voltar cai no ponto certo, sem nada preso', async ({ page }) => {
  const jogo = lutaCom(10, 9, 40, venceu)
  const certa = duracaoCerta(jogo)
  expect(certa).toBeGreaterThan(12)
  await abrir(page, jogo)
  await ate(page, CHEFE, 5)
  const t = (await quando(page, CHEFE))!
  await correr(page, t, 1.2)
  await visivel(page, false)
  await page.clock.runFor(6_000)
  await visivel(page, true)
  await page.clock.runFor(100)
  await ate(page, 'Vitória!', 90)
  expect(Math.abs(((await quando(page, 'Vitória!'))! - t) / 1000 - certa)).toBeLessThan(0.3)
  expect(await page.evaluate((c) => window.escritos.filter((e) => e.texto === c).length, CHEFE), 'a apresentação não se repete').toBe(1)
})
