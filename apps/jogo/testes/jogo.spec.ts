import { abrirCom, expect, irPara, item, partida, test } from './apoio'

test('entra com um nome e continua ao recarregar', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Jogar' }).click()
  await expect(page.getByRole('alert')).toContainText('pelo menos 2 letras')
  await page.getByLabel('Como quer ser chamado?').fill('Iara')
  await page.getByRole('button', { name: 'Jogar' }).click()
  await expect(page.getByRole('region', { name: 'Grupo' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('region', { name: 'Grupo' })).toBeVisible()
})

test('quem chega vê a dica de boas-vindas sem rolar', async ({ page }) => {
  await abrirCom(page, partida())
  await expect(page.getByText('Boas-vindas à Academia Boitatá!')).toBeInViewport({ ratio: 1 })
})

test('o grupo luta sozinho, vence e ganha ouro', async ({ page }) => {
  await abrirCom(page, partida())
  await expect(page.getByText('Última luta:')).toBeVisible({ timeout: 75_000 })
  await expect(page.getByRole('region', { name: 'Batalha' })).toContainText('2 de 10')
})

test('troca uma runa sabendo antes o que ela forma', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 1, parada: 2 }))
  await page.getByRole('button', { name: 'Trocar runas' }).click()
  const ficha = page.getByRole('article', { name: /Ficha de/ })
  await expect(ficha.getByRole('heading', { name: 'Feitiço' })).toBeInViewport()
  await ficha.getByRole('button', { name: 'Espaço 3: vazio' }).click()
  const fogo = ficha.getByRole('group', { name: 'Runas guardadas' }).getByRole('button', { name: /Fogo/ })
  await expect(fogo).toContainText('Forma')
  await fogo.click()
  await expect(ficha.getByRole('button', { name: 'Espaço 3: Fogo' })).toBeVisible()
})

test('equipa os achados da mochila', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 6, parada: 6, itens: [item('achado')] }))
  await irPara(page, 'Mochila')
  await page.getByRole('button', { name: 'Equipar os melhores no grupo' }).click()
  await expect(page.getByText('Nada guardado.')).toBeVisible()
})

test('matricula o quarto aluno', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 3, parada: 4, ouro: 1000 }))
  await irPara(page, 'Escola')
  await page.getByRole('button', { name: 'Matricular', exact: true }).first().click()
  await irPara(page, 'Alunos')
  await expect(page.getByRole('region', { name: 'Grupo' })).toContainText('4 de 4')
})

test('mostra o que o grupo ganhou com o jogo fechado', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 3, parada: 3, ultimaVez: Date.now() - 2 * 3600_000 }))
  const aviso = page.getByRole('alertdialog')
  await expect(aviso).toContainText('Enquanto você dormia')
  await aviso.getByRole('button', { name: 'Continuar' }).click()
  await expect(aviso).toBeHidden()
})

test('nenhuma tela passa da largura, e toda aba abre do começo', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 6, parada: 6, itens: [item('a'), item('b')] }))
  for (const aba of ['Alunos', 'Mochila', 'Grimório', 'Escola', 'Batalha']) {
    await page.evaluate(() => { scrollTo(0, 9999) })
    await irPara(page, aba)
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), aba).toBeLessThanOrEqual(0)
  }
})
