import { criarSorte, gerarItem, LENDARIOS, NOME_RARIDADE, type EstadoJogo, type Item, type Raridade } from '@boitata/combate'
import type { Page } from '@playwright/test'
import { abrirCom, expect, irPara, partida, test } from './apoio'

const RARIDADES: Raridade[] = ['comum', 'incomum', 'raro', 'epico', 'lendario']
const TIPOS = ['cajado', 'manto', 'amuleto'] as const
const METAS = ['andar-3', 'feiticos-5', 'andar-5', 'quarto-aluno', 'nivel-6', 'construcao', 'melhoria-2', 'andar-9', 'boitata']

/** Um item de cada tipo e raridade pedidos, com nome e bônus de verdade. */
function feito(id: string, raridade: Raridade, tipo: Item['tipo'], andar = 6): Item {
  for (let s = 1; ; s++) {
    const i = gerarItem(id, andar, criarSorte(s))
    if (i.raridade === raridade && i.tipo === tipo) return i
  }
}
/** Sessenta itens na proporção de uma mochila comum: 6 épicos, 9 raros, 18 incomuns e 27 comuns. */
const sessenta = () => Array.from({ length: 60 }, (_, i) => feito(`i${i}`, i % 10 === 0 ? 'epico' : i % 20 < 3 || i % 20 === 13 ? 'raro' : i % 10 < 6 && i % 2 ? 'incomum' : 'comum', TIPOS[i % 3]!, 1 + (i % 9)))

function comItens(itens: Item[]): EstadoJogo {
  const e = partida({ maiorAndar: 9, parada: 1, metas: METAS, itens })
  // Cada aluno veste raridades diferentes: as cinco aparecem em uso.
  return { ...e, alunos: e.alunos.map((a, k) => ({ ...a, equipamentos: Object.fromEntries(TIPOS.map((t, j) => [t, feito(`${a.id}-${t}`, RARIDADES[(k * 3 + j) % 5]!, t)])) })) }
}
async function guardados(page: Page, itens: Item[]) {
  await abrirCom(page, comItens(itens))
  await irPara(page, 'Mochila')
  await page.getByRole('tab', { name: /^Guardados/ }).click()
  await expect(page.locator('.arte-item').first()).toBeVisible()
}
const sombra = (page: Page, r: Raridade) => page.locator(`.arte-item[data-raridade="${r}"]`).first().evaluate((e) => getComputedStyle(e).boxShadow)
const semSobra = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
const animadas = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.animationName === 'arte-item-luz').length)

test.describe('com animação', () => {
  test.use({ contextOptions: { reducedMotion: 'no-preference' } })

  test('só do raro para cima brilham, e o nome da raridade continua escrito', async ({ page }) => {
    await guardados(page, RARIDADES.map((r, i) => feito(r, r, TIPOS[i % 3]!)))
    expect(await sombra(page, 'comum')).toBe('none')
    expect(await sombra(page, 'incomum')).toBe('none')
    expect(await sombra(page, 'raro')).not.toBe('none')
    expect(await sombra(page, 'epico')).not.toBe(await sombra(page, 'raro'))
    expect(await sombra(page, 'lendario')).not.toBe(await sombra(page, 'epico'))
    for (const nome of ['comum', 'incomum', 'raro', 'épico', 'lendário']) await expect(page.getByText(new RegExp(`^(Cajado|Manto|Amuleto) ${nome}, nv\\.`))).toBeVisible()
  })

  test('a luz passa uma vez só nos épicos e depois a lista fica parada', async ({ page }) => {
    // Conta quando começam: numa máquina lenta, a luz já passou quando o teste vai olhar.
    await page.addInitScript(() => { let n = 0; document.addEventListener('animationstart', (e) => { if (e.animationName === 'arte-item-luz') document.documentElement.dataset.luzes = `${++n}` }) })
    await guardados(page, sessenta())
    await expect(page.locator('.arte-item')).toHaveCount(60)
    await expect(page.locator('.arte-item-luz')).toHaveCount(6)
    expect(await page.locator('.arte-item-luz').first().evaluate((e) => getComputedStyle(e, '::before').animationIterationCount)).toBe('1')
    await expect(page.locator('html')).toHaveAttribute('data-luzes', '6')
    await expect.poll(() => animadas(page)).toBe(0)
  })

  test('a escolha de menos animação tira a luz e mantém o brilho', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('academia-boitata-animacao', JSON.stringify({ state: { escolha: true }, version: 0 })))
    await guardados(page, sessenta())
    await expect(page.locator('.arte-item-luz').first()).toBeHidden()
    expect(await animadas(page)).toBe(0)
    expect(await sombra(page, 'epico')).not.toBe('none')
  })
})

test('nos itens em uso e no detalhe a raridade está escrita', async ({ page }) => {
  await abrirCom(page, comItens([]))
  await irPara(page, 'Mochila')
  await expect(page.getByRole('button', { name: /^Ver .*, épico, de/ }).first()).toContainText('Épico')
  await page.getByRole('button', { name: /^Ver .*, épico, de/ }).first().click()
  await expect(page.getByRole('dialog')).toContainText('épico, nv.')
  await expect(page.getByRole('dialog').locator('.arte-item[data-raridade="epico"]')).toBeVisible()
})

/** Abre a ficha do aluno na parte dos itens. */
async function abrirFicha(page: Page, aluno: string) {
  await irPara(page, 'Alunos')
  await page.getByRole('region', { name: 'Grupo' }).getByRole('button', { name: new RegExp(aluno) }).first().click()
  const ficha = page.getByRole('article', { name: /Ficha de/ })
  await ficha.getByRole('tab', { name: 'Itens' }).click()
  return ficha
}
/** Grupo forte num andar fundo, para a Soneca trazer vários itens. */
function dormindo(): EstadoJogo {
  const e = comItens([])
  const forte = (id: string) => Object.fromEntries(TIPOS.map((t) => [t, feito(`${id}-${t}`, 'epico', t, 60)]))
  return { ...e, maiorAndar: 25, parada: 25, alunos: e.alunos.map((a) => ({ ...a, nivel: 40, equipamentos: forte(a.id) })), ultimaVez: Date.now() - 12 * 3600_000 }
}

test('a ficha mostra o brilho e o nome da raridade', async ({ page }) => {
  const jogo = comItens([])
  await abrirCom(page, jogo)
  const ficha = await abrirFicha(page, jogo.alunos[1]!.nome)
  await expect(ficha.locator('.arte-item[data-raridade="epico"]')).toBeVisible()
  await expect(ficha.getByText('Épico, nv. 6')).toBeVisible()
})

test('a Soneca mostra o brilho e o nome da raridade dos achados, e cabe em 375x812', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await abrirCom(page, dormindo())
  const achados = page.getByRole('alertdialog').getByRole('list', { name: 'Itens achados' }).getByRole('listitem')
  await expect(achados.first()).toBeVisible()
  for (const li of await achados.all()) {
    const r = await li.locator('.arte-item').getAttribute('data-raridade') as Raridade
    await expect(li).toContainText(NOME_RARIDADE[r].toLowerCase())
  }
  expect(await page.getByRole('alertdialog').evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(0)
})

test('nada estoura a largura em 375x812', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  const jogo = comItens(sessenta())
  await abrirCom(page, jogo)
  await irPara(page, 'Mochila')
  for (const aba of [/^Em uso/, /^Guardados/]) {
    await page.getByRole('tab', { name: aba }).click()
    await expect(page.locator('.arte-item').first()).toBeVisible()
    expect(await semSobra(page)).toBeLessThanOrEqual(0)
    // Medir cada quadro também: o corte da página poderia esconder a sobra.
    expect(await page.locator('.arte-item').evaluateAll((l) => l.filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > 375) }).length)).toBe(0)
  }
  await abrirFicha(page, jogo.alunos[1]!.nome)
  expect(await semSobra(page)).toBeLessThanOrEqual(0)
})

test('o texto do cartão épico tem contraste de 4,5 para 1', async ({ page }) => {
  await guardados(page, [feito('e', 'epico', 'cajado')])
  const cartao = page.getByRole('listitem').filter({ has: page.locator('.arte-item[data-raridade="epico"]') })
  const razoes = await cartao.evaluate((li) => {
    const tela = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    const luz = (cores: string[]) => {
      for (const c of cores) { tela.fillStyle = c; tela.fillRect(0, 0, 1, 1) }
      const [r, g, b] = [...tela.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
    }
    const { backgroundColor, backgroundImage } = getComputedStyle(li)
    // O pior caso: o começo do degradê, onde o roxo é mais forte.
    const fundo = luz([backgroundColor, /(?:rgba?|color|oklab)\([^)]*\)/.exec(backgroundImage)![0]])
    return [...li.querySelectorAll('strong, p')].slice(0, 3).map((e) => (luz([getComputedStyle(e).color]) + 0.05) / (fundo + 0.05))
  })
  expect(razoes).toHaveLength(3)
  for (const r of razoes) expect(r).toBeGreaterThanOrEqual(4.5)
})

test('o lendário mostra o poder dele, vem travado e a ajuda diz as chances', async ({ page }) => {
  const nomes = Object.keys(LENDARIOS)
  const todos = nomes.map((n) => ({ ...feito(n, 'lendario', LENDARIOS[n]!.tipo), id: n, nome: n }))
  await guardados(page, todos)
  for (const n of nomes) {
    const cartao = page.getByRole('listitem').filter({ has: page.locator('strong', { hasText: new RegExp(`^${n}$`) }) })
    await expect(cartao).toContainText(LENDARIOS[n]!.descricao)
    await expect(cartao.getByRole('button', { name: new RegExp(`^Vender ${n}`) })).toBeDisabled()
  }
  if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/lendarios-${test.info().project.name}.png`, fullPage: true })
  await page.getByRole('button', { name: 'Raridade dos itens' }).click()
  await expect(page.getByText('Lendário: 0,5%')).toBeVisible()
  if (process.env.FOTOS) await page.screenshot({ path: `${process.env.FOTOS}/chances-${test.info().project.name}.png` })
})

test('passa um item em uso para outra pessoa, e quem já tinha um troca', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  const base = comItens([])
  const [a, b] = base.alunos
  const e = { ...base, alunos: base.alunos.map((x) => (x === b ? { ...x, equipamentos: { ...x.equipamentos, manto: undefined } } : x)) } as EstadoJogo
  await abrirCom(page, JSON.parse(JSON.stringify(e)))
  await irPara(page, 'Mochila')
  const itensDe = (nome: string) => page.getByRole('list', { name: `Itens de ${nome}` })
  const [cajadoA, mantoA, cajadoB] = [a!.equipamentos.cajado!, a!.equipamentos.manto!, b!.equipamentos.cajado!]
  for (const [i, acao] of [[mantoA, 'Passar para'], [cajadoA, 'Trocar com']] as const) {
    await itensDe(a!.nome).getByRole('button', { name: `Ver ${i.nome}` }).click()
    await page.getByRole('button', { name: 'Passar para outra pessoa' }).click()
    expect(await semSobra(page)).toBeLessThanOrEqual(0)
    await page.getByRole('button', { name: `${acao} ${b!.nome}` }).click()
    await expect(page.getByText(`${b!.nome} agora usa ${i.nome}.`)).toBeVisible()
    await expect(page.getByRole('dialog')).toBeHidden()
  }
  // Não olha o lugar que ficou vazio: se a luta acabar antes, um achado entra nele.
  for (const i of [mantoA, cajadoA]) await expect(itensDe(b!.nome).getByRole('button', { name: `Ver ${i.nome}` })).toBeVisible()
  await expect(itensDe(a!.nome).getByRole('button', { name: `Ver ${cajadoB.nome}` })).toBeVisible()
})
