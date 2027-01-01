import { criarSorte, gerarItem, type EstadoJogo } from '@boitata/combate'
import type { Browser, BrowserContext, Page } from '@playwright/test'
import { comecar, expect, irPara, partida, test } from './apoio'

const SENHA = 'uma-senha-boa'
let vez = 0
const novoEmail = () => `gente-${process.pid}-${Date.now()}-${++vez}@exemplo.com`
/** Cada teste vem de um endereço diferente, para o limite de tentativas não juntar todos. */
const endereco = () => `10.${process.pid % 250}.${vez % 250}.${Math.floor(Math.random() * 250)}`

test.beforeEach(async ({ context }) => { await context.setExtraHTTPHeaders({ 'x-forwarded-for': endereco() }) })

const campo = (page: Page, nome: string) => page.getByRole('main').locator('label', { hasText: nome }).locator('input')
async function criar(page: Page, email: string, nome = 'Iara') {
  await page.goto('/')
  await page.getByRole('button', { name: 'Ainda não tenho conta' }).click()
  await campo(page, 'Como quer ser chamado?').fill(nome)
  await campo(page, 'E-mail').fill(email)
  await campo(page, 'Senha').fill(SENHA)
  await page.getByRole('button', { name: 'Criar conta' }).click()
}
async function entrar(page: Page, email: string, senha = SENHA) {
  await campo(page, 'E-mail').fill(email)
  await campo(page, 'Senha').fill(senha)
  await page.getByRole('button', { name: 'Entrar', exact: true }).click()
}
const ajustes = (page: Page) => page.getByRole('button', { name: 'Ajustes' }).click()
const salvou = (page: Page) => page.waitForResponse((r) => r.url().endsWith('/api/partida') && r.request().method() === 'PUT' && r.status() === 200, { timeout: 40_000 })
const naConta = (page: Page) => page.evaluate(async () => ((await (await fetch('/api/dados')).json()) as { partida: { jogo: EstadoJogo } | null }).partida?.jogo)
/** Outro aparelho: navegador limpo. */
async function outro(browser: Browser): Promise<[Page, BrowserContext]> {
  const c = await browser.newContext({ locale: 'pt-BR', reducedMotion: 'reduce', baseURL: test.info().project.use.baseURL, extraHTTPHeaders: { 'x-forwarded-for': endereco() } })
  return [await c.newPage(), c]
}
/** Progresso de antes das contas, guardado só com o nome. */
const jaJogou = (page: Page, jogo: EstadoJogo) => page.addInitScript((j) => {
  if (localStorage.getItem('academia-boitata-nomes')) return
  localStorage.setItem('academia-boitata-nomes', '["Bento"]')
  localStorage.setItem('academia-boitata:bento', JSON.stringify({ version: 7, state: { jogo: j, andarEscolhido: null, guia: true } }))
}, jogo)
const ouro = (page: Page) => page.getByRole('button', { name: /Ouro/ }).first()

test('cria a conta, joga, e continua em outro aparelho, que passa a ser o que vale', async ({ page, browser }) => {
  const email = novoEmail()
  await criar(page, email)
  const primeiro = salvou(page)
  await comecar(page)
  await primeiro
  await expect(page.getByRole('navigation', { name: 'Seções' })).toBeVisible()
  const daqui = (await naConta(page))!
  await ajustes(page)
  await expect(page.getByText('O progresso é salvo sozinho na conta.')).toBeVisible()

  const [segundo, contexto] = await outro(browser)
  await segundo.goto('/')
  await entrar(segundo, email)
  await expect(segundo.getByRole('navigation', { name: 'Seções' })).toBeVisible()
  await irPara(segundo, 'Alunos')
  for (const a of daqui.alunos) await expect(segundo.getByText(a.nome).first()).toBeVisible()
  // O primeiro aparelho continua aberto: no próximo envio, percebe e para.
  await expect(page.getByText('O jogo foi aberto em outro lugar')).toBeVisible({ timeout: 40_000 })
  await page.getByRole('button', { name: 'Jogar aqui' }).click()
  await expect(page.getByRole('navigation', { name: 'Seções' })).toBeVisible()
  await expect(segundo.getByText('O jogo foi aberto em outro lugar')).toBeVisible({ timeout: 40_000 })
  await contexto.close()
})

test('leva para a conta o progresso que estava no navegador, sem apagar o de lá', async ({ page }) => {
  await jaJogou(page, partida({ ouro: 4321, maiorAndar: 9, parada: 9 }))
  const foi = salvou(page)
  await criar(page, novoEmail())
  await foi
  const jogo = (await naConta(page))!
  expect(jogo.maiorAndar).toBeGreaterThanOrEqual(9)
  expect(jogo.ouro).toBeGreaterThanOrEqual(4321)
  expect(await page.evaluate(() => localStorage.getItem('academia-boitata:bento'))).not.toBeNull()
  // Já foi para uma conta: a próxima criada aqui começa do zero.
  await ajustes(page)
  await page.getByRole('button', { name: 'Sair da conta' }).click()
  await expect(campo(page, 'E-mail')).toBeVisible()
  await criar(page, novoEmail(), 'Moema')
  await expect(page.getByRole('button', { name: /^Começar com/ })).toBeVisible()
})

test('recarregar logo depois de mudar algo não perde a mudança, mesmo com a resposta perdida', async ({ page }) => {
  await criar(page, novoEmail())
  const um = salvou(page)
  await comecar(page)
  await um
  // O servidor recebe, mas a resposta não volta.
  await page.route('**/api/partida', async (r) => { await r.fetch(); await r.abort() })
  await ajustes(page)
  await page.getByLabel('Mostrar dicas').uncheck()
  await page.waitForEvent('requestfailed', { timeout: 40_000 })
  await page.unroute('**/api/partida')
  await page.reload()
  await ajustes(page)
  await expect(page.getByLabel('Mostrar dicas')).not.toBeChecked()
  await expect(page.getByText('O jogo foi aberto em outro lugar')).toHaveCount(0)
  await salvou(page)
})

test.describe('sem internet', () => {
  test('continua jogando e envia quando ela volta', async ({ page, context }) => {
    await criar(page, novoEmail())
    const um = salvou(page)
    await comecar(page)
    await um
    await context.setOffline(true)
    await ajustes(page)
    await page.getByLabel('Mostrar dicas').uncheck()
    await expect(page.getByText(/^Sem conexão/)).toBeVisible({ timeout: 40_000 })
    const foi = salvou(page)
    await context.setOffline(false)
    await foi
    await expect(page.getByText('O progresso é salvo sozinho na conta.')).toBeVisible()
  })

  test('com o servidor fora do ar, não mostra o progresso do navegador, que pode ser velho', async ({ page }) => {
    await criar(page, novoEmail())
    const um = salvou(page)
    await comecar(page)
    await um
    await page.route('**/api/**', (r) => r.abort())
    await page.reload()
    await expect(page.getByText('Não deu para falar com o servidor')).toBeVisible()
    await page.unroute('**/api/**')
    await page.getByRole('button', { name: 'Tentar de novo' }).click()
    await expect(page.getByRole('navigation', { name: 'Seções' })).toBeVisible()
  })

  test('se os dois aparelhos jogaram, continua o que foi mais longe', async ({ page, browser }) => {
    const email = novoEmail()
    await criar(page, email)
    const um = salvou(page)
    await comecar(page)
    await um
    await page.goto('about:blank')
    const [segundo, contexto] = await outro(browser)
    await segundo.goto('/')
    await entrar(segundo, email)
    await salvou(segundo)
    await contexto.close()
    // Este aparelho jogou dez minutos sem conseguir enviar.
    await page.route('**/favicon-de-teste', (r) => r.fulfill({ contentType: 'text/html', body: 'oi' }))
    await page.goto('/favicon-de-teste')
    await page.evaluate(() => {
      const chave = Object.keys(localStorage).find((k) => k.endsWith(':marca'))!
      localStorage.setItem(chave, JSON.stringify({ ...JSON.parse(localStorage.getItem(chave)!), desde: Date.now() - 600_000 }))
      const jogo = chave.replace(':marca', '')
      const t = JSON.parse(localStorage.getItem(jogo)!)
      localStorage.setItem(jogo, JSON.stringify({ ...t, state: { ...t.state, jogo: { ...t.state.jogo, ouro: 7777, ultimaVez: Date.now() } } }))
    })
    await page.goto('/')
    await expect.poll(async () => (await naConta(page))?.ouro, { timeout: 40_000 }).toBeGreaterThanOrEqual(7777)
  })

  test('um aparelho parado em um andar menor nunca passa na frente da conta, mesmo jogado por último', async ({ page }) => {
    await jaJogou(page, partida({ maiorAndar: 5, parada: 5 }))
    const um = salvou(page)
    await criar(page, novoEmail())
    await um
    await page.route('**/teste-vazio', (r) => r.fulfill({ contentType: 'text/html', body: 'oi' }))
    await page.goto('/teste-vazio')
    await page.evaluate(() => {
      const chave = Object.keys(localStorage).find((k) => k.endsWith(':marca'))!
      localStorage.setItem(chave, JSON.stringify({ ...JSON.parse(localStorage.getItem(chave)!), envio: 'outro-aparelho', pendentes: [], desde: Date.now() - 7_200_000 }))
      const t = JSON.parse(localStorage.getItem(chave.replace(':marca', ''))!)
      localStorage.setItem(chave.replace(':marca', ''), JSON.stringify({ ...t, state: { ...t.state, jogo: { ...t.state.jogo, ouro: 7777, maiorAndar: 2, ultimaVez: Date.now() } } }))
    })
    await page.goto('/')
    await expect(page.getByRole('navigation', { name: 'Seções' })).toBeVisible()
    await salvou(page)
    expect((await naConta(page))!.maiorAndar).toBeGreaterThanOrEqual(5)
  })

  test('senha errada, e-mail repetido e campos vazios explicam o que fazer', async ({ page }) => {
    const email = novoEmail()
    await page.goto('/')
    await page.getByRole('button', { name: 'Entrar', exact: true }).click()
    await expect(page.getByRole('alert')).toHaveText('Confira o e-mail: ele não parece completo.')
    await entrar(page, email)
    await expect(page.getByRole('alert')).toHaveText('E-mail ou senha errados.')
    await criar(page, email)
    await expect(page.getByRole('button', { name: /^Começar com/ })).toBeVisible()
    await page.context().clearCookies()
    await criar(page, email)
    await expect(page.getByRole('alert')).toContainText('Já existe uma conta com este e-mail')
  })

  test('sai da conta sem deixar o progresso no navegador, e apaga a conta com a senha', async ({ page }) => {
    const email = novoEmail()
    await criar(page, email)
    const um = salvou(page)
    await comecar(page)
    await um
    await ajustes(page)
    await page.getByRole('button', { name: 'Sair da conta' }).click()
    await expect(campo(page, 'E-mail')).toBeVisible()
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('academia-boitata-conta')))).toEqual([])
    await entrar(page, email)
    await expect(ouro(page)).toBeVisible()
    await ajustes(page)
    await page.getByRole('button', { name: 'Apagar conta' }).click()
    const janela = page.getByRole('alertdialog')
    await janela.getByLabel('Sua senha').fill('errada-errada')
    await janela.getByRole('button', { name: 'Apagar conta' }).click()
    await expect(janela.getByRole('alert')).toHaveText('Senha errada.')
    await janela.getByLabel('Sua senha').fill(SENHA)
    await janela.getByRole('button', { name: 'Apagar conta' }).click()
    await entrar(page, email)
    await expect(page.getByRole('alert')).toHaveText('E-mail ou senha errados.')
    // Com um cadastro novo, a conta volta do zero.
    await criar(page, email, 'Moema')
    await expect(page.getByRole('button', { name: /^Começar com/ })).toBeVisible()
  })
})

test('ao fechar com um envio no ar, o que foi jogado depois também chega', async ({ page }) => {
  // Mochila enorme: inteira, não caberia no que o navegador deixa enviar ao fechar.
  const sorte = criarSorte(9)
  await jaJogou(page, partida({ maiorAndar: 3, parada: 1, itens: Array.from({ length: 600 }, (_, i) => gerarItem(`i${i}`, 1 + (i % 3), sorte)) }))
  const primeiro = salvou(page)
  await criar(page, novoEmail())
  await primeiro
  const corpos: { envio: string; pendentes: string[]; tamanho: number; estado: { jogo: { ouro: number } } }[] = []
  let soltar = () => {}
  const preso = new Promise<void>((r) => { soltar = r })
  await page.route('**/api/partida', async (rota) => {
    const texto = rota.request().postData()!
    corpos.push({ ...JSON.parse(texto) as typeof corpos[0], tamanho: texto.length })
    if (corpos.length === 1) await preso
    await rota.continue()
  })
  await expect.poll(() => corpos.length, { timeout: 30_000 }).toBe(1)
  // O jogo segue, e a aba fecha antes de a resposta chegar.
  await page.waitForTimeout(1500)
  await page.evaluate(() => dispatchEvent(new Event('pagehide')))
  await expect.poll(() => corpos.length).toBe(2)
  expect(corpos[1]!.pendentes).toContain(corpos[0]!.envio)
  expect(corpos[0]!.tamanho).toBeGreaterThan(60_000)
  expect(corpos[1]!.tamanho).toBeLessThan(60_000)
  const ultimo = corpos[1]!.estado.jogo.ouro
  await expect.poll(async () => (await naConta(page))!.ouro).toBe(ultimo)
  // O envio que ficou para trás chega depois e não desfaz nada, nem para o jogo.
  soltar()
  await page.waitForTimeout(800)
  expect((await naConta(page))!.ouro).toBe(ultimo)
  expect((await naConta(page))!.itens).toHaveLength(600)
  await expect(page.getByRole('navigation', { name: 'Seções' })).toBeVisible()
})

test('apagar a conta em um aparelho avisa no outro', async ({ page }) => {
  const email = novoEmail()
  await jaJogou(page, partida({ maiorAndar: 3, parada: 1 }))
  const um = salvou(page)
  await criar(page, email)
  await um
  // Apaga pelo servidor, como faria um aparelho que não recebeu a resposta.
  expect((await page.request.post('/api/conta/apagar', { data: { senha: SENHA }, headers: { origin: new URL(page.url()).origin } })).status()).toBe(200)
  await ajustes(page)
  await page.getByRole('button', { name: 'Salvar agora' }).click()
  await expect(page.getByRole('alert')).toContainText('Esta conta foi apagada.')
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('academia-boitata-conta:')))).toEqual([])
})

test('começar do zero explica o que some, e outro aparelho não traz o antigo de volta', async ({ page, browser }) => {
  const email = novoEmail()
  await jaJogou(page, partida({ maiorAndar: 9, parada: 9 }))
  const um = salvou(page)
  await criar(page, email)
  await um
  const [segundo, contexto] = await outro(browser)
  await segundo.goto('/')
  await entrar(segundo, email)
  await expect(segundo.getByRole('navigation', { name: 'Seções' })).toBeVisible()
  await ajustes(segundo)
  await segundo.getByRole('button', { name: 'Começar do zero' }).click()
  const janela = segundo.getByRole('alertdialog')
  await expect(janela.getByRole('listitem')).toHaveCount(4)
  const apagar = janela.getByRole('button', { name: 'Apagar e começar do zero' })
  await expect(apagar).toBeDisabled()
  await janela.getByLabel('Entendi que não dá para recuperar').check()
  await apagar.click()
  await expect(segundo.getByRole('button', { name: /^Começar com/ })).toBeVisible()
  await contexto.close()
  // O primeiro aparelho tem o andar 9 guardado, e mesmo assim volta para a escolha do professor.
  await page.reload()
  await expect(page.getByRole('button', { name: /^Começar com/ })).toBeVisible()
  await comecar(page)
  await expect.poll(async () => (await naConta(page))?.alunos.length, { timeout: 40_000 }).toBeGreaterThan(0)
  expect((await naConta(page))!.maiorAndar).toBeLessThan(9)
})

test('endereço de troca de senha vencido explica e deixa pedir outro', async ({ page }) => {
  await page.goto('/?senha=vencido')
  await campo(page, 'Senha').fill(SENHA)
  await page.getByRole('button', { name: 'Trocar a senha' }).click()
  await expect(page.getByRole('alert')).toContainText('Este endereço já foi usado ou venceu')
  await page.getByRole('button', { name: 'Voltar para entrar' }).click()
  await page.getByRole('button', { name: 'Esqueci a senha' }).click()
  await campo(page, 'E-mail').fill(novoEmail())
  await page.getByRole('button', { name: 'Enviar e-mail' }).click()
  await expect(page.getByRole('status')).toContainText('chegará um e-mail')
})

test('se o banco voltar no tempo, o progresso do navegador continua', async ({ page }) => {
  await criar(page, novoEmail())
  const um = salvou(page)
  await comecar(page)
  await um
  await page.route('**/api/partida/abrir', async (r) => { const resposta = await r.fetch(); await r.fulfill({ response: resposta, json: { recomeco: 0, revisao: 0, envio: '', versao: 0, ha: 0, salvaHa: 0, estado: null } }) })
  await page.route('**/api/partida', (r) => r.fulfill({ json: { tipo: 'salva', revisao: 1, envio: (r.request().postDataJSON() as { envio: string }).envio } }))
  await page.reload()
  await expect(page.getByRole('navigation', { name: 'Seções' })).toBeVisible()
})

test('Salvar agora leva o progresso na hora', async ({ page }) => {
  await criar(page, novoEmail())
  const um = salvou(page)
  await comecar(page)
  await um
  await ajustes(page)
  await page.getByLabel('Mostrar dicas').uncheck()
  await page.getByRole('button', { name: 'Salvar agora' }).click()
  await expect(page.getByText('Progresso salvo na conta', { exact: true })).toBeVisible()
  expect(await page.evaluate(async () => ((await (await fetch('/api/dados')).json()) as { partida: { guia: boolean } }).partida.guia)).toBe(false)
  // Quem entrou continua dentro ao fechar e abrir de novo.
  const outraAba = await page.context().newPage()
  await page.close()
  await outraAba.goto('/')
  await expect(outraAba.getByRole('navigation', { name: 'Seções' })).toBeVisible()
})

test('ao voltar a uma aba parada, descobre na hora que o jogo continuou em outro aparelho', async ({ page, browser }) => {
  const email = novoEmail()
  await criar(page, email)
  const um = salvou(page)
  await comecar(page)
  await um
  const [segundo, contexto] = await outro(browser)
  await segundo.goto('/')
  await entrar(segundo, email)
  await expect(segundo.getByRole('navigation', { name: 'Seções' })).toBeVisible()
  await contexto.close()
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.getByText('O jogo foi aberto em outro lugar')).toBeVisible({ timeout: 3_000 })
})
