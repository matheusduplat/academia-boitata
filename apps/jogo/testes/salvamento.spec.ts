import { readFile } from 'node:fs/promises'
import { criarSorte, ganhoAoEquipar, gerarItem, type EstadoJogo } from '@boitata/combate'
import { test as semVigia, type Page } from '@playwright/test'
import { abrirCom, comecar, expect, irPara, item, partida, partidaAntiga, partidaComProva, test } from './apoio'

const CHAVE = 'academia-boitata:teste'
const HORA = 3600_000
const AVISO_ABRIR = 'Não deu para abrir seu progresso'
const AVISO_SALVAR = 'O navegador não está salvando seu progresso'
const OUTRA_ABA = 'O jogo está aberto em outra aba'
const NAO_E_COPIA = 'Este arquivo não é uma cópia do jogo'
/** Metas já pagas: o prêmio delas mudaria o ouro no meio do teste. */
const PAGAS = ['andar-3', 'feiticos-5', 'andar-5', 'quarto-aluno', 'nivel-6', 'construcao', 'melhoria-2', 'andar-9', 'boitata']

const salvo = (jogo: unknown, version = 7) => JSON.stringify({ version, state: { jogo, andarEscolhido: null, guia: true } })
const grupo = (page: Page) => page.getByRole('region', { name: 'Grupo' })
const guardado = (page: Page, chave = CHAVE) => page.evaluate((c) => localStorage.getItem(c), chave)
const jogoGuardado = async (page: Page) => (JSON.parse((await guardado(page))!) as { state: { jogo: EstadoJogo } }).state.jogo

/** Abre o jogo com o texto cru do salvamento, do jeito que estiver. */
async function abrirComTexto(page: Page, texto: string, extras: Record<string, string> = {}) {
  await page.addInitScript(([chave, t, e]) => {
    if (localStorage.getItem('academia-boitata-nomes')) return
    for (const [k, v] of Object.entries({ 'academia-boitata-jogador': 'Teste', 'academia-boitata-nomes': '["Teste"]', [chave]: t, ...e })) localStorage.setItem(k, v)
  }, [CHAVE, texto, extras] as const)
  await page.goto('/')
}

interface Vigia { cheio: boolean; gravacoes: string[]; golpes: number; avisos: string[] }
declare global { interface Window { vigia: Vigia; quebrar: boolean } }

/** Anota cada gravação do progresso, cada mudança de vida e cada aviso. Com `cheio`, o navegador recusa gravar. */
const vigiar = (page: Page) => page.addInitScript((chave) => {
  const v: Vigia = window.vigia = { cheio: false, gravacoes: [], golpes: 0, avisos: [] }
  const gravar = Storage.prototype.setItem
  Storage.prototype.setItem = function (k, t) {
    if (v.cheio) throw new DOMException('Sem espaço', 'QuotaExceededError')
    if (k === chave) v.gravacoes.push(t)
    gravar.call(this, k, t)
  }
  new MutationObserver((mudancas) => {
    for (const m of mudancas) {
      if (m.type === 'attributes' && (m.target as Element).getAttribute('aria-label')?.startsWith('Vida ')) v.golpes++
      for (const n of m.addedNodes) if (n instanceof Element) for (const a of [n, ...n.querySelectorAll('[data-sonner-toast]')]) if (a.matches('[data-sonner-toast]')) v.avisos.push(a.textContent)
    }
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label'] })
}, CHAVE)
const avisosCom = (page: Page, texto: string) => page.evaluate((t) => window.vigia.avisos.filter((a) => a.includes(t)).length, texto)

async function abrirLoja(page: Page) {
  await irPara(page, 'Escola')
  await page.getByRole('tab', { name: 'Loja' }).click()
}
const comprarFogo = (page: Page) => page.getByRole('button', { name: /Comprar Runa de Fogo/ }).click()
const runasDeFogo = (page: Page) => page.getByRole('region', { name: 'Loja de runas' }).getByRole('listitem').filter({ hasText: 'Fogo' })

test.describe('jogo aberto fora da vista', () => {
  const aberta = partida({ maiorAndar: 3, parada: 3, metas: PAGAS })
  const visivel = (page: Page, sim: boolean) => page.evaluate((s) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (s ? 'visible' : 'hidden') })
    document.dispatchEvent(new Event('visibilitychange'))
  }, sim)
  const continuou = (page: Page) => page.getByText('O grupo continuou lutando')

  async function abrir(page: Page) {
    await page.clock.install()
    await abrirCom(page, { ...aberta, ultimaVez: Date.now() })
    await expect(grupo(page)).toBeVisible()
    await page.clock.runFor(2_000)
  }

  test('em outra aba, o grupo luta e ganha como se estivesse à vista', async ({ page }) => {
    await abrir(page)
    const antes = await jogoGuardado(page)
    await visivel(page, false)
    // Escondida, a página ainda recebe o relógio de tempos em tempos.
    for (let i = 0; i < 20; i++) await page.clock.fastForward(60_000)
    const durante = await jogoGuardado(page)
    expect(durante.ouro).toBeGreaterThan(antes.ouro)
    expect(durante.maiorAndar).toBeGreaterThan(antes.maiorAndar)
    await visivel(page, true)
    await expect(continuou(page)).toBeVisible()
    await expect(page.getByRole('alertdialog')).toBeHidden()
    // Sair e voltar na hora não rende de novo.
    const { ouro } = await jogoGuardado(page)
    await visivel(page, false)
    await visivel(page, true)
    expect((await jogoGuardado(page)).ouro).toBe(ouro)
  })

  test('ao voltar, a luta segue de onde está e termina', async ({ page }) => {
    await abrir(page)
    await visivel(page, false)
    await page.clock.fastForward(5 * 60_000)
    await visivel(page, true)
    const { ouro } = await jogoGuardado(page)
    await page.clock.resume()
    await expect.poll(async () => (await jogoGuardado(page)).ouro, { timeout: 60_000 }).toBeGreaterThan(ouro)
  })

  test('página congelada ou aparelho dormindo com o jogo aberto: não vira soneca', async ({ page }) => {
    await abrir(page)
    const antes = await jogoGuardado(page)
    // Os relógios da página param e, ao acordar, disparam uma vez só.
    await page.clock.fastForward(2 * HORA)
    await expect(continuou(page)).toBeVisible()
    await expect(page.getByRole('alertdialog')).toBeHidden()
    expect((await jogoGuardado(page)).ouro).toBeGreaterThan(antes.ouro)
  })

  test('com o jogo à vista, nada de aviso nem de ganho extra', async ({ page }) => {
    await abrir(page)
    for (let i = 0; i < 12; i++) await page.clock.fastForward(10_000)
    await expect(continuou(page)).toBeHidden()
    await expect(page.getByRole('alertdialog')).toBeHidden()
    expect(Math.abs((await jogoGuardado(page)).ultimaVez - await page.evaluate(() => Date.now()))).toBeLessThan(15_000)
  })

  test('fechar a página conta como soneca', async ({ page, context }) => {
    await abrirCom(page, { ...aberta, ultimaVez: Date.now() })
    await expect(grupo(page)).toBeVisible()
    await page.close()
    const nova = await context.newPage()
    await nova.clock.install({ time: Date.now() + 2 * HORA })
    await nova.goto('/')
    await expect(nova.getByRole('alertdialog')).toContainText('O grupo treinou por 2 h')
    await expect(nova.getByRole('button', { name: 'Continuar' })).toBeFocused()
  })
})

test('os golpes da luta não regravam o progresso', async ({ page }) => {
  await vigiar(page)
  await abrirCom(page, partida({ maiorAndar: 5, parada: 6, metas: PAGAS }))
  await expect.poll(() => page.evaluate(() => window.vigia.golpes), { timeout: 40_000 }).toBeGreaterThan(0)
  await page.evaluate(() => { window.vigia.golpes = 0; window.vigia.gravacoes = window.vigia.gravacoes.slice(-1) })
  await expect.poll(() => page.evaluate(() => window.vigia.golpes), { timeout: 40_000 }).toBeGreaterThanOrEqual(8)
  const { golpes, gravacoes } = await page.evaluate(() => window.vigia)
  expect(gravacoes.filter((t, i) => i && t === gravacoes[i - 1]).length, 'gravações sem nada novo').toBe(0)
  expect(gravacoes.length - 1, `gravações em ${golpes} golpes`).toBeLessThan(golpes / 2)
})

test.describe('progresso que não abre', () => {
  const cortado = salvo(partida({ ouro: 777 })).slice(0, 300)
  const { alunos: _, ...semAlunos } = partida({ ouro: 777 })
  const casos = {
    'texto cortado': cortado,
    'sem nenhum aluno': salvo({ ...partida(), alunos: [], grupo: [] }),
    'sem a lista de alunos': salvo(semAlunos),
    'antigo e sem partida': JSON.stringify({ version: 3, state: {} }),
  }
  for (const [nome, texto] of Object.entries(casos)) {
    test(`${nome}: guarda uma cópia, avisa e começa de novo`, async ({ page }) => {
      await vigiar(page)
      await abrirComTexto(page, texto)
      await expect(page.getByText(AVISO_ABRIR)).toBeVisible()
      await expect(page.getByText('Guardamos uma cópia neste navegador. Você vai começar uma partida nova.')).toBeVisible()
      await comecar(page)
      await expect(grupo(page)).toBeVisible()
      expect(await guardado(page, `${CHAVE}:copia`)).toBe(texto)
      expect(await avisosCom(page, AVISO_ABRIR)).toBe(1)
      // A partida nova vale: ao recarregar, não avisa de novo nem guarda outra cópia.
      await page.reload()
      await expect(grupo(page)).toBeVisible()
      await expect(page.getByText(AVISO_ABRIR)).toBeHidden()
      expect(await guardado(page, `${CHAVE}:copia`)).toBe(texto)
      expect(await guardado(page, `${CHAVE}:copia-2`)).toBeNull()
    })
  }

  test('uma cópia anterior não é apagada', async ({ page }) => {
    await abrirComTexto(page, cortado, { [`${CHAVE}:copia`]: 'cópia de antes' })
    await expect(page.getByText(AVISO_ABRIR)).toBeVisible()
    expect(await guardado(page, `${CHAVE}:copia`)).toBe('cópia de antes')
    expect(await guardado(page, `${CHAVE}:copia-2`)).toBe(cortado)
  })

  test('sem vaga para outra cópia, nada antigo se perde, e apagar libera a partida nova', async ({ page }) => {
    const cheias = { [`${CHAVE}:copia`]: 'um', [`${CHAVE}:copia-2`]: 'dois', [`${CHAVE}:copia-3`]: 'três' }
    await abrirComTexto(page, cortado, cheias)
    await expect(page.getByText(AVISO_ABRIR)).toBeVisible()
    await expect(page.getByText('esta partida nova não será salva')).toBeVisible()
    await comecar(page)
    await irPara(page, 'Escola')
    await page.waitForTimeout(11_000) // passa do relógio de presença, de 10 s
    for (const [k, v] of Object.entries({ ...cheias, [CHAVE]: cortado })) expect(await guardado(page, k), k).toBe(v)
    await page.getByRole('button', { name: 'Ajustes' }).click()
    await page.getByRole('button', { name: 'Apagar progresso' }).click()
    await page.getByRole('button', { name: 'Apagar e recomeçar' }).click()
    await expect.poll(() => guardado(page)).toBeNull()
    await comecar(page)
    expect((await jogoGuardado(page)).alunos).toHaveLength(3)
    for (const [k, v] of Object.entries(cheias)) expect(await guardado(page, k), k).toBe(v)
  })
})

test('sem espaço no navegador, o jogo segue e avisa uma vez', async ({ page }) => {
  await vigiar(page)
  await abrirCom(page, partida({ maiorAndar: 3, parada: 1, ouro: 5000, metas: PAGAS }))
  await abrirLoja(page)
  await page.evaluate(() => { window.vigia.cheio = true })
  for (let i = 2; i <= 5; i++) {
    await comprarFogo(page)
    await expect(runasDeFogo(page)).toContainText(`Você tem ${i}`)
  }
  await expect(page.getByText(AVISO_SALVAR)).toBeVisible()
  expect(await avisosCom(page, AVISO_SALVAR)).toBe(1)
  // Voltou a caber: grava o que ficou para trás, e um novo problema avisa outra vez.
  await page.evaluate(() => { window.vigia.cheio = false })
  await comprarFogo(page)
  expect((await jogoGuardado(page)).runas.fogo).toBe(6)
  await page.evaluate(() => { window.vigia.cheio = true })
  await comprarFogo(page)
  await expect.poll(() => avisosCom(page, AVISO_SALVAR)).toBe(2)
})

test.describe('duas abas', () => {
  const rica = partida({ maiorAndar: 3, parada: 1, ouro: 5000, metas: PAGAS })
  const aviso = (page: Page) => page.getByRole('heading', { name: OUTRA_ABA })

  test('a primeira para quando a segunda abre, e "Jogar aqui" troca de volta', async ({ page, context }) => {
    test.slow()
    await vigiar(page)
    await abrirCom(page, rica)
    await expect(grupo(page)).toBeVisible()
    const outra = await context.newPage()
    const erros: string[] = []
    outra.on('pageerror', (e) => erros.push(e.message))
    await vigiar(outra)
    await outra.goto('/')
    await expect(grupo(outra)).toBeVisible()
    await expect(aviso(page)).toBeVisible()
    await expect(aviso(outra)).toBeHidden()
    // O jogo saiu mesmo da tela: nem cena, nem painéis, nem gravações.
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(grupo(page)).toHaveCount(0)
    const antes = await page.evaluate(() => window.vigia.gravacoes.length)
    await abrirLoja(outra)
    await comprarFogo(outra)
    await expect(runasDeFogo(outra)).toContainText('Você tem 2')
    await page.waitForTimeout(11_000) // passa do relógio de presença, de 10 s
    expect(await page.evaluate(() => window.vigia.gravacoes.length)).toBe(antes)
    await expect(aviso(outra)).toBeHidden()

    await page.getByRole('button', { name: 'Jogar aqui' }).click()
    await expect(aviso(outra)).toBeVisible()
    await expect(aviso(page)).toBeHidden()
    await abrirLoja(page)
    await expect(runasDeFogo(page)).toContainText('Você tem 2')
    // E mais uma vez, no outro sentido.
    await comprarFogo(page)
    await outra.getByRole('button', { name: 'Jogar aqui' }).click()
    await expect(aviso(page)).toBeVisible()
    await abrirLoja(outra)
    await expect(runasDeFogo(outra)).toContainText('Você tem 3')
    expect(erros).toEqual([])
  })

  test('a aba que não recebeu o aviso percebe antes de gravar por cima', async ({ page }) => {
    await abrirCom(page, rica)
    await abrirLoja(page)
    // Trocar daqui de dentro não gera o evento, como em uma página que o navegador congelou.
    const daOutra = salvo({ ...rica, ouro: 9999, ultimaVez: Date.now() })
    // Troca e compra no mesmo instante, para nenhum relógio perceber antes.
    await page.evaluate(([c, t]) => {
      localStorage.setItem(c, t)
      document.querySelector<HTMLButtonElement>('button[aria-label^="Comprar Runa de Fogo"]')!.click()
    }, [CHAVE, daOutra] as const)
    await expect(aviso(page)).toBeVisible()
    expect(await guardado(page)).toBe(daOutra)
  })

  test('jogadores diferentes jogam ao mesmo tempo', async ({ page, context }) => {
    await abrirCom(page, rica)
    await expect(grupo(page)).toBeVisible()
    const outra = await context.newPage()
    await outra.addInitScript(() => localStorage.setItem('academia-boitata-jogador', 'Iara'))
    await outra.goto('/')
    await comecar(outra)
    await expect(grupo(outra)).toBeVisible()
    await page.waitForTimeout(11_000) // as duas já gravaram a presença
    for (const p of [page, outra]) {
      await expect(aviso(p)).toBeHidden()
      await expect(grupo(p)).toBeVisible()
    }
    expect(await guardado(outra, 'academia-boitata:iara')).not.toBeNull()
  })
})

test.describe('cópia em arquivo', () => {
  const abrirAjustes = (page: Page) => page.getByRole('button', { name: 'Ajustes' }).click()
  async function escolher(page: Page, texto: string | Buffer) {
    await abrirAjustes(page)
    const [seletor] = await Promise.all([page.waitForEvent('filechooser'), page.getByText('Restaurar cópia').click()])
    await seletor.setFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(texto) })
  }
  const rica = partida({ maiorAndar: 3, parada: 2, ouro: 4321, metas: PAGAS })
  const pergunta = (page: Page) => page.getByRole('alertdialog', { name: 'Restaurar esta cópia?' })

  test('com outro jogador em outra aba, restaura só o desta', async ({ page, context }) => {
    await abrirCom(page, rica)
    await expect(grupo(page)).toBeVisible()
    const outra = await context.newPage()
    await outra.addInitScript(() => localStorage.setItem('academia-boitata-jogador', 'Iara'))
    await outra.goto('/')
    await comecar(outra)
    await expect.poll(() => guardado(outra, 'academia-boitata:iara')).not.toBeNull()
    const alunosDaIara = (JSON.parse((await guardado(outra, 'academia-boitata:iara'))!) as { state: { jogo: EstadoJogo } }).state.jogo.alunos.map((a) => a.nome)

    await escolher(page, salvo({ ...rica, ouro: 777_777 }))
    await expect(pergunta(page)).toContainText('O progresso atual de Teste')
    const restaurar = pergunta(page).getByRole('button', { name: 'Restaurar' })
    // Altura do layout: a janela entra ampliando, e a medida na tela pegaria o meio do caminho.
    expect(await restaurar.evaluate((b) => (b as HTMLElement).offsetHeight)).toBeGreaterThanOrEqual(44)
    await Promise.all([page.waitForEvent('load'), restaurar.click()])
    await expect(grupo(page)).toBeVisible()
    expect((await jogoGuardado(page)).ouro).toBeGreaterThanOrEqual(777_777)
    await abrirAjustes(page)
    await expect(page.getByText('Jogando como Teste')).toBeVisible()
    const iara = (JSON.parse((await guardado(outra, 'academia-boitata:iara'))!) as { state: { jogo: EstadoJogo } }).state.jogo
    expect(iara.alunos.map((a) => a.nome)).toEqual(alunosDaIara)
    expect(iara.ouro).toBeLessThan(777_777)
  })

  test('guarda em um navegador e restaura em outro, sem render soneca', async ({ page, browser }) => {
    await abrirCom(page, rica)
    await abrirAjustes(page)
    const [baixado] = await Promise.all([page.waitForEvent('download'), page.getByText('Guardar cópia').click()])
    expect(baixado.suggestedFilename()).toMatch(/^academia-boitata-teste-\d{4}-\d{2}-\d{2}\.json$/i)
    const copia = JSON.parse(await readFile(await baixado.path(), 'utf8')) as { version: number; state: { jogo: EstadoJogo } }
    expect(copia.version).toBe(7)
    expect(copia.state.jogo.ouro).toBeGreaterThanOrEqual(4321)
    copia.state.jogo.ultimaVez -= 5 * HORA

    const limpo = await browser.newContext()
    const nova = await limpo.newPage()
    const erros: string[] = []
    nova.on('pageerror', (e) => erros.push(e.message))
    await nova.goto('/')
    await nova.getByLabel('Como quer ser chamado?').fill('Iara')
    await nova.getByRole('button', { name: 'Jogar' }).click()
    await comecar(nova)
    await expect(grupo(nova)).toBeVisible()
    await escolher(nova, JSON.stringify(copia))
    await expect(pergunta(nova)).toBeVisible()
    await Promise.all([nova.waitForEvent('load'), pergunta(nova).getByRole('button', { name: 'Restaurar' }).click()])
    await expect(nova.getByRole('banner')).toContainText(/4\.[3-9]\d\d/)
    for (const { nome } of rica.alunos) await expect(grupo(nova)).toContainText(nome)
    await expect(nova.getByRole('alertdialog')).toBeHidden()
    expect(erros).toEqual([])
    await limpo.close()
  })

  test('uma cópia de versão antiga também serve', async ({ page }) => {
    const { metas: _m, construcoes: _c, runasCompradas: _r, parada: _p, ...antigo } = rica
    await abrirCom(page, partida())
    await escolher(page, salvo(antigo, 6))
    await Promise.all([page.waitForEvent('load'), pergunta(page).getByRole('button', { name: 'Restaurar' }).click()])
    await expect(page.getByRole('banner')).toContainText(/4\.[3-9]\d\d/)
  })

  test('cancelar não muda nada, e dá para escolher o mesmo arquivo de novo', async ({ page }) => {
    await abrirCom(page, partida({ ouro: 50 }))
    for (let i = 0; i < 2; i++) {
      await escolher(page, salvo(rica))
      await pergunta(page).getByRole('button', { name: 'Cancelar' }).click()
      await expect(pergunta(page)).toBeHidden()
    }
    expect((await jogoGuardado(page)).ouro).toBeLessThan(1000)
    await expect(page.getByRole('banner')).not.toContainText('4.')
  })

  const ruins = { 'que não é JSON': 'isto não é uma cópia', 'de outra coisa': '{"version":7,"state":{"jogo":{"alunos":[]}}}', 'nulo': 'null', 'grande demais': Buffer.alloc(5 * 1024 * 1024 + 10, ' ') }
  for (const [nome, conteudo] of Object.entries(ruins)) {
    test(`arquivo ${nome} é recusado`, async ({ page }) => {
      await abrirCom(page, partida({ ouro: 50 }))
      await escolher(page, conteudo)
      await expect(page.getByText(NAO_E_COPIA)).toBeVisible()
      await expect(pergunta(page)).toBeHidden()
      expect((await jogoGuardado(page)).ouro).toBeGreaterThanOrEqual(50)
    })
  }

  test('em tela baixa, dá para alcançar todos os botões dos ajustes', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 600 })
    await abrirCom(page, rica)
    await abrirAjustes(page)
    for (const nome of ['Trocar de jogador', 'Guardar cópia', 'Restaurar cópia', 'Apagar progresso']) {
      const botao = page.getByText(nome)
      await botao.scrollIntoViewIfNeeded()
      await expect(botao).toBeInViewport({ ratio: 1 })
    }
  })

  // Aqui o erro na página é de propósito.
  semVigia('se o jogo quebrar, a tela de falha ainda guarda a cópia', async ({ page }) => {
    await page.addInitScript(() => {
      const original = Number.prototype.toLocaleString
      Number.prototype.toLocaleString = function (this: number, ...a: []) {
        if (window.quebrar) throw new Error('quebra de teste')
        return original.apply(this, a)
      }
    })
    await abrirCom(page, rica)
    await expect(grupo(page)).toBeVisible()
    // Quebra e troca de aba no mesmo instante: a tela de falha pode aparecer antes de um clique de fora.
    await page.evaluate(() => { window.quebrar = true; [...document.querySelectorAll<HTMLButtonElement>('nav button')].find((b) => b.textContent.includes('Alunos'))!.click() })
    await expect(page.getByRole('heading', { name: 'Um feitiço deu errado' })).toBeVisible()
    const [baixado] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Guardar cópia do progresso' }).click()])
    expect(JSON.parse(await readFile(await baixado.path(), 'utf8'))).toMatchObject({ version: 7, state: { jogo: { maiorAndar: 3 } } })
  })
})

test('a mochila cheia mostra 60 itens por vez, mas conta todos', async ({ page }) => {
  const sorte = criarSorte(9)
  const itens = Array.from({ length: 200 }, (_, i) => gerarItem(`i${i}`, 1 + (i % 6), sorte))
  const e = partida({ maiorAndar: 6, parada: 1, itens, metas: PAGAS })
  await abrirCom(page, e)
  await irPara(page, 'Mochila')
  await page.getByRole('tab', { name: 'Guardados 200' }).click()
  const naTela = page.getByRole('button', { name: /^Vender .* por/ })
  const mais = page.getByRole('button', { name: 'Mostrar mais' })
  await expect(naTela).toHaveCount(60)
  await expect(page.getByRole('button', { name: 'Tudo 200' })).toBeVisible()
  const fracos = itens.filter((i) => e.alunos.every((a) => ganhoAoEquipar(a, i) <= 0)).length
  if (fracos) await expect(page.getByRole('button', { name: `Vender ${fracos} que ninguém usaria` })).toBeVisible()
  await mais.click()
  await expect(naTela).toHaveCount(120)
  // Com 200 itens de três tipos, o mais comum sempre passa de 60.
  const [tipo, quantos] = (['Cajados', 'Mantos', 'Amuletos'] as const).map((nome, k) => [nome, itens.filter((i) => i.tipo === (['cajado', 'manto', 'amuleto'] as const)[k]).length] as const).sort((a, b) => b[1] - a[1])[0]!
  await page.getByRole('button', { name: `${tipo} ${quantos}` }).click()
  await expect(naTela).toHaveCount(60)
  await page.getByRole('button', { name: 'Tudo 200' }).click()
  await expect(naTela).toHaveCount(60)
  for (const n of [120, 180, 200]) { await mais.click(); await expect(naTela).toHaveCount(n) }
  await expect(mais).toBeHidden()
})

test('vender os que ninguém usaria vale também para os que não estão na tela', async ({ page }) => {
  const bom = { ...item('bom', 30), bonus: { vida: 9999, poder: 9999, velocidade: 9999 } }
  const base = partida({ maiorAndar: 6, parada: 1, metas: PAGAS })
  const alunos = base.alunos.map((a) => ({ ...a, equipamentos: { cajado: { ...bom, id: `c${a.id}`, tipo: 'cajado' as const }, manto: { ...bom, id: `m${a.id}`, tipo: 'manto' as const }, amuleto: { ...bom, id: `a${a.id}`, tipo: 'amuleto' as const } } }))
  await abrirCom(page, { ...base, alunos, itens: Array.from({ length: 90 }, (_, i) => ({ ...item(`f${i}`, 2) })) })
  await irPara(page, 'Mochila')
  await page.getByRole('tab', { name: 'Guardados 90' }).click()
  await page.getByRole('button', { name: 'Vender 90 que ninguém usaria' }).click()
  await expect(page.getByText('Nada guardado.')).toBeVisible()
})

test('a dica de itens melhores vem antes da dica da prova', async ({ page }) => {
  const e = partidaComProva()
  await abrirCom(page, { ...e, metas: PAGAS, descobertos: ['agua+agua', 'fogo+vento', 'agua+vida', 'fogo+vida'], itens: [item('bom', 10)] })
  const dica = page.getByRole('complementary', { name: 'Dica' })
  await expect(dica).toContainText('Há itens melhores guardados')
  await dica.getByRole('button', { name: 'Equipar o grupo' }).click()
  await expect(dica).toContainText('já pode virar Mestre')
})

test.describe('progresso de versões antigas', () => {
  const novo = partidaAntiga({ maiorAndar: 7, ouro: 4321 })
  const { metas: _m, construcoes: _c, runasCompradas: _r, parada: _p, ...antigo } = { ...novo, alunos: novo.alunos.map((a) => ({ ...a, nivel: 9 })) }

  test('abre com os alunos e o ouro de antes', async ({ page }) => {
    await abrirComTexto(page, salvo(antigo, 6))
    await expect(page.getByRole('banner')).toContainText(/4\.[3-9]\d\d/)
    for (const { nome } of antigo.alunos) await expect(grupo(page).getByRole('listitem').filter({ hasText: nome })).toContainText('nv. 9')
    await expect(page.getByText(AVISO_ABRIR)).toBeHidden()
    expect(await guardado(page, `${CHAVE}:copia`)).toBeNull()
  })

  test('o de antes dos nomes passa para o primeiro que entrar', async ({ page }) => {
    await page.addInitScript((t) => { if (!localStorage.getItem('academia-boitata-nomes')) localStorage.setItem('academia-boitata', t) }, salvo(antigo, 6))
    await page.goto('/')
    await page.getByLabel('Como quer ser chamado?').fill('Iara')
    await page.getByRole('button', { name: 'Jogar' }).click()
    await expect(page.getByRole('banner')).toContainText(/4\.[3-9]\d\d/)
  })
})
