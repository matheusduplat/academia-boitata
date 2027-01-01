import type { Page } from '@playwright/test'
import { abrirCom, comecar, expect, irPara, partida, partidaComProva, test } from './apoio'

const caixa = (page: Page) => page.getByRole('checkbox', { name: 'Menos animação' })
const abrirAjustes = (page: Page) => page.getByRole('button', { name: 'Ajustes' }).click()
const valendo = (page: Page, menos: boolean) => expect(page.locator(menos ? 'html[data-menos-animacao]' : 'html:not([data-menos-animacao])')).toHaveCount(1)
/** O que o navegador faria com este elemento, já com as duas regras de estilo somadas. */
const estilo = (page: Page, seletor: string) => page.locator(seletor).first().evaluate((el) => { const { transitionProperty, animationDuration } = getComputedStyle(el); return { transitionProperty, animationDuration } })
/** Anota cada pedido de rolagem: true quando é suave. */
const vigiarRolagem = (page: Page) => page.addInitScript(() => {
  const suaves: boolean[] = []
  Object.assign(window, { suaves })
  const anotar = (o: unknown) => { if (o && typeof o === 'object' && 'behavior' in o) suaves.push(o.behavior === 'smooth') }
  const rolar = window.scrollTo.bind(window) as (...a: unknown[]) => void
  window.scrollTo = ((...a: unknown[]) => { anotar(a[0]); rolar(...a) }) as typeof window.scrollTo
  const ate = Element.prototype.scrollIntoView
  Element.prototype.scrollIntoView = function (o) { anotar(o); ate.call(this, o) }
})
const rolagens = (page: Page) => page.evaluate(() => (window as unknown as { suaves: boolean[] }).suaves)

for (const [sistema, menos] of [['reduce', true], ['no-preference', false]] as const) {
  test.describe(`sistema em ${sistema}`, () => {
    test.use({ contextOptions: { reducedMotion: sistema } })

    test('começa pela preferência do sistema e a acompanha', async ({ page }) => {
      await abrirCom(page, partida())
      await valendo(page, menos)
      await abrirAjustes(page)
      await expect(caixa(page)).toBeChecked({ checked: menos })
      await page.emulateMedia({ reducedMotion: menos ? 'no-preference' : 'reduce' })
      await valendo(page, !menos)
      await expect(caixa(page)).toBeChecked({ checked: !menos })
    })

    test('a escolha do jogador vale na hora, vale mais que o sistema e continua ao recarregar', async ({ page }) => {
      await abrirCom(page, partida())
      await abrirAjustes(page)
      await caixa(page).setChecked(!menos)
      await valendo(page, !menos)
      await page.emulateMedia({ reducedMotion: menos ? 'no-preference' : 'reduce' })
      await page.emulateMedia({ reducedMotion: sistema })
      await valendo(page, !menos)
      // Antes de o jogo desenhar qualquer coisa a marca já está certa.
      await page.addInitScript(() => new MutationObserver((_, o) => {
        if (!document.getElementById('root')?.childElementCount) return
        Object.assign(window, { noComeco: document.documentElement.hasAttribute('data-menos-animacao') })
        o.disconnect()
      }).observe(document, { childList: true, subtree: true }))
      await page.reload()
      await valendo(page, !menos)
      expect(await page.evaluate(() => (window as unknown as { noComeco: boolean }).noComeco)).toBe(!menos)
      await abrirAjustes(page)
      await expect(caixa(page)).toBeChecked({ checked: !menos })
    })

    test('muda o estilo e os avisos sem recarregar', async ({ page }) => {
      await abrirCom(page, partida({ maiorAndar: 1, parada: 2 }))
      await abrirAjustes(page)
      const botao = '[data-slot="popover-content"] button'
      const anda = async (sim: boolean) => {
        const { transitionProperty } = await estilo(page, botao)
        if (sim) expect(transitionProperty).toBe('all')
        else expect(transitionProperty).toMatch(/^opacity, color/)
        const { animationDuration } = await estilo(page, '[data-slot="popover-content"]')
        expect(parseFloat(animationDuration)).toBeCloseTo(sim ? 0.1 : 0.00001, 6)
      }
      await anda(!menos)
      await caixa(page).setChecked(!menos)
      await anda(menos)
      // O navegador sem espaço faz surgir um aviso de verdade.
      await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('Sem espaço', 'QuotaExceededError') } })
      await expect(page.getByText('O navegador não está salvando seu progresso')).toBeVisible({ timeout: 20_000 })
      const aviso = (await estilo(page, '[data-aviso]')).transitionProperty
      if (menos) expect(aviso).toBe('all')
      else expect(aviso).toMatch(/^opacity, color/)
    })

    test('as rolagens seguem a escolha', async ({ page }) => {
      await vigiarRolagem(page)
      await abrirCom(page, partidaComProva())
      await page.setViewportSize({ width: 375, height: 812 })
      const abrirFicha = async () => {
        await irPara(page, 'Alunos')
        await page.getByRole('region', { name: 'Grupo' }).locator('[data-aluno]').first().getByRole('button').first().click()
      }
      await abrirFicha()
      await expect.poll(async () => (await rolagens(page)).at(-1)).toBe(!menos)
      await abrirAjustes(page)
      await caixa(page).setChecked(!menos)
      await page.keyboard.press('Escape')
      const antes = (await rolagens(page)).length
      await abrirFicha()
      await expect.poll(async () => (await rolagens(page)).slice(antes).at(-1)).toBe(menos)
      // A prova espera a luta acabar para começar.
      const antesDaProva = (await rolagens(page)).length
      await page.getByRole('button', { name: 'Fazer a Prova de Mestre' }).click()
      await expect.poll(async () => (await rolagens(page)).slice(antesDaProva).at(-1), { timeout: 40_000 }).toBe(menos)
    })
  })
}

test('apagar o progresso ou trocar de jogador não perde a escolha', async ({ page }) => {
  await abrirCom(page, partida())
  await abrirAjustes(page)
  await caixa(page).uncheck()
  await page.getByRole('button', { name: 'Apagar progresso' }).click()
  await page.getByRole('button', { name: 'Apagar e recomeçar' }).click()
  await comecar(page)
  await expect(page.getByRole('alertdialog')).toHaveCount(0)
  await valendo(page, false)
  await abrirAjustes(page)
  await page.getByRole('button', { name: 'Trocar de jogador' }).click()
  await page.getByLabel('Como quer ser chamado?').fill('Iara')
  await valendo(page, false)
  await page.getByRole('button', { name: 'Jogar' }).click()
  await comecar(page)
  await abrirAjustes(page)
  await expect(page.getByText('Jogando como Iara')).toBeVisible()
  await expect(caixa(page)).not.toBeChecked()
})

test('a escolha não entra no progresso guardado', async ({ page }) => {
  await abrirCom(page, partida())
  await abrirAjustes(page)
  await caixa(page).uncheck()
  const guardado = await page.evaluate(() => ({ progresso: localStorage.getItem('academia-boitata:teste'), escolha: localStorage.getItem('academia-boitata-animacao') }))
  expect(guardado.progresso).not.toContain('escolha')
  expect(JSON.parse(guardado.escolha!)).toMatchObject({ state: { escolha: false } })
})

test('o menu cabe em 375x812, com alvos de 44 px', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await abrirCom(page, partida())
  await abrirAjustes(page)
  const menu = page.locator('[data-slot="popover-content"]')
  await expect(menu).toBeInViewport({ ratio: 1 })
  expect(await menu.evaluate((m) => [m.scrollHeight - m.clientHeight, m.scrollWidth - m.clientWidth])).toEqual([0, 0])
  for (const alvo of await menu.locator('label, button').all()) expect(Math.round((await alvo.boundingBox())!.height), await alvo.innerText()).toBeGreaterThanOrEqual(44)
  await page.screenshot({ path: info.outputPath('menu-375.png') })
})

test('os Ajustes mostram a versão no fim', async ({ page }) => {
  await abrirCom(page, partida())
  await abrirAjustes(page)
  await expect(page.getByText(/^Temporada \d+ - (Beta )?\d+\.\d+\.\d+$/)).toBeVisible()
})
