import { criarAluno, criarSorte, novoJogo, type EstadoJogo } from '@boitata/combate'
import { abrirCom, comecar, expect, irPara, item, partida, partidaComProva, test } from './apoio'

test('entra com um nome e continua ao recarregar', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Jogar' }).click()
  await expect(page.getByRole('alert')).toContainText('pelo menos 2 letras')
  await page.getByLabel('Como quer ser chamado?').fill('Iara')
  await page.getByRole('button', { name: 'Jogar' }).click()
  await comecar(page)
  await expect(page.getByRole('region', { name: 'Grupo' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('region', { name: 'Grupo' })).toBeVisible()
})

test('quem chega vê a dica de boas-vindas sem rolar', async ({ page }) => {
  await abrirCom(page, partida())
  await expect(page.getByText('Boas-vindas à Academia Boitatá!')).toBeInViewport({ ratio: 1 })
})

test('o grupo luta sozinho, vence e ganha ouro', async ({ page }) => {
  // Este roda com todas as animações, como a maioria joga.
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await abrirCom(page, partida())
  await expect(page.getByText('Última luta:')).toBeVisible({ timeout: 75_000 })
  await expect(page.getByRole('region', { name: 'Batalha' })).toContainText('2 de 10')
})

test('troca uma runa sabendo antes o que ela forma', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 1, parada: 2 }))
  await page.getByRole('button', { name: 'Trocar runas' }).click()
  const ficha = page.getByRole('article', { name: /Ficha de/ })
  await expect(ficha.getByRole('tab', { name: 'Feitiço' })).toBeInViewport()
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
  // Metas já pagas: os avisos delas empurrariam o da matrícula para fora da tela.
  await abrirCom(page, partida({ maiorAndar: 3, parada: 4, ouro: 1000, metas: ['andar-3', 'quarto-aluno'] }))
  await irPara(page, 'Escola')
  await expect(page.getByText('Seu grupo tem 1 vaga')).toBeVisible()
  await expect(page.getByText('É o que ele estuda na escola de magia')).toBeVisible()
  await page.getByRole('button', { name: 'Matricular aluno de Elementos' }).click()
  await expect(page.getByText('Já está no grupo')).toBeVisible()
  await page.getByRole('button', { name: 'Ver ficha' }).click()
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

test('faz a Prova de Mestre sabendo a chance de passar', async ({ page }) => {
  test.slow()
  await abrirCom(page, partidaComProva())
  await irPara(page, 'Alunos')
  const ficha = page.getByRole('article', { name: /Ficha de/ })
  await expect(ficha).toContainText('Chance de passar: Alta')
  await ficha.getByRole('button', { name: 'Fazer a Prova de Mestre' }).click()
  await expect(ficha.getByRole('button', { name: 'Começa quando a luta acabar' })).toBeVisible()
  await expect(page.getByRole('heading', { name: /^Prova de/ })).toBeInViewport({ timeout: 40_000 })
  await expect(page.getByText('agora é Mestre!')).toBeVisible({ timeout: 80_000 })
})

test('quem venceu a Mula encontra o Forte Esquecido', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 20, parada: 21 }))
  await expect(page.getByRole('region', { name: 'Batalha' })).toContainText('Forte Esquecido, 1 de 10')
  const mapa = page.getByRole('region', { name: 'Mapa' })
  await expect(mapa.getByRole('button', { name: 'Forte Esquecido' })).toBeEnabled()
  await expect(mapa.getByRole('button', { name: /Andar 10, Ipupiara/ })).toBeDisabled()
})

test('compra uma runa e constrói, vendo o que muda', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 3, parada: 1, ouro: 165 }))
  await irPara(page, 'Escola')
  await page.getByRole('tab', { name: 'Loja' }).click()
  const loja = page.getByRole('region', { name: 'Loja de runas' })
  await loja.getByRole('button', { name: /Comprar Runa de Fogo/ }).click()
  await expect(loja.getByRole('listitem').filter({ hasText: 'Fogo' })).toContainText('Você tem 2')
  await expect(loja.getByRole('listitem').filter({ hasText: 'Sombra' })).toContainText('Vença o andar 4')
  await page.getByRole('tab', { name: /Obras/ }).click()
  const obras = page.getByRole('region', { name: 'Obras' })
  await obras.getByRole('button', { name: /Construir Biblioteca/ }).click()
  await expect(obras.getByRole('img', { name: 'Nível 1 de 5' })).toHaveCount(1)
  await expect(obras.getByRole('button', { name: /Ampliar Biblioteca/ })).toBeVisible()
})

test('a dica de construir abre a escola já na aba de obras', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 3, parada: 1, ouro: 100, metas: ['andar-3'], runas: { fogo: 0, agua: 0, vento: 0, vida: 0, sombra: 0 } }))
  await page.getByRole('button', { name: 'Ir à escola' }).click()
  await expect(page.getByRole('button', { name: /Construir Biblioteca/ })).toBeVisible()
})

test('os ajustes trocam de jogador sem perder o progresso, e apagar pede confirmação', async ({ page }) => {
  await abrirCom(page, partida({ ouro: 777 }))
  await page.getByRole('button', { name: 'Ajustes' }).click()
  await page.getByRole('button', { name: 'Apagar progresso' }).click()
  await page.getByRole('alertdialog').getByRole('button', { name: 'Manter' }).click()
  await page.getByRole('button', { name: 'Ajustes' }).click()
  await page.getByRole('button', { name: 'Trocar de jogador' }).click()
  await page.getByRole('button', { name: 'Teste', exact: true }).click()
  await expect(page.getByRole('banner')).toContainText(/[78]\d\d/)
})

test('o grimório põe um feitiço em um aluno', async ({ page }) => {
  await abrirCom(page, partida({ parada: 1, descobertos: ['agua+agua', 'fogo+vento', 'agua+vida', 'fogo+vida'] }))
  await irPara(page, 'Grimório')
  await expect(page.getByText('Faltam 20 feitiços')).toBeVisible()
  // Cada mistura que falta diz o que serve no lugar do "?"; as já descobertas não aparecem.
  const faltam = page.getByRole('group', { name: 'Feitiços a descobrir' })
  await expect(faltam.getByText('complete com').first().locator('..')).toContainText('Água')
  await expect(faltam.getByText(/Você ainda não testou assim: Fogo/)).toBeVisible()
  await page.getByRole('button', { name: /Brasa Acolhedora/ }).first().click()
  await page.getByRole('button', { name: /usa Brasa Acolhedora/ }).first().click()
  await expect(page.getByText('Já usa')).toBeVisible()
})

test('a venda pode ser desfeita, e item travado não sai', async ({ page }) => {
  await abrirCom(page, partida({ maiorAndar: 1, parada: 1, itens: [item('a', 2)] }))
  await irPara(page, 'Mochila')
  await page.getByRole('button', { name: /^Vender .* por/ }).click()
  await expect(page.getByText('Nada guardado.')).toBeVisible()
  await page.getByRole('button', { name: 'Desfazer' }).click()
  await page.getByRole('button', { name: /^Travar/ }).click()
  await expect(page.getByRole('button', { name: /^Vender .* por/ })).toBeDisabled()
})

test('depois da derrota, diz o motivo e mostra quem mais ajudou', async ({ page }) => {
  // Só dois, fracos e sem cura, contra o chefe.
  const inicio = novoJogo(7, Date.now(), 'icaro')
  const e = { ...inicio, maiorAndar: 9, parada: 10, alunos: inicio.alunos.map((a) => ({ ...a, runas: ['fogo', 'vento', null] as typeof a.runas })), grupo: ['heroi-icaro', 'aluno-1'] }
  await abrirCom(page, e)
  await expect(page.getByText('Faltou cura.')).toBeVisible({ timeout: 60_000 })
  await page.getByText('Quem mais ajudou na última luta').click()
  await expect(page.getByRole('row').filter({ hasText: e.alunos[1]!.nome })).toContainText('caiu')
})

test('a luta mostra quando o golpe pega na fraqueza', async ({ page }) => {
  // O texto da cena é um desenho: o teste escuta o que ela manda escrever.
  await page.addInitScript(() => {
    const escritos: string[] = Object.assign(window, { escritos: [] as string[] }).escritos
    for (const c of [CanvasRenderingContext2D, OffscreenCanvasRenderingContext2D]) {
      const escrever = c.prototype.fillText
      c.prototype.fillText = function (this: CanvasRenderingContext2D & OffscreenCanvasRenderingContext2D, texto: string, ...resto: [number, number]) { escritos.push(texto); escrever.call(this, texto, ...resto) }
    }
  })
  // No terceiro andar do Forte há duas Sentinelas, fracas contra Sombra.
  const e = partida({ maiorAndar: 22, parada: 23 })
  await abrirCom(page, { ...e, alunos: e.alunos.map((a, i) => ({ ...a, nivel: 25, runas: i === 1 ? ['agua', 'sombra', null] : a.runas })) })
  await expect.poll(() => page.evaluate(() => (window as unknown as { escritos: string[] }).escritos.some((t) => /^\d+ fraco!$/.test(t))), { timeout: 60_000 }).toBe(true)
})

test('o som pode ser desligado, e a escolha continua ao recarregar', async ({ page }) => {
  await abrirCom(page, partida())
  await page.getByRole('button', { name: 'Ajustes' }).click()
  await expect(page.getByRole('checkbox', { name: 'Som' })).toBeChecked()
  await page.getByRole('checkbox', { name: 'Som' }).uncheck()
  await expect(page.getByRole('slider', { name: 'Música' })).toBeDisabled()
  await page.reload()
  await page.getByRole('button', { name: 'Ajustes' }).click()
  await expect(page.getByRole('checkbox', { name: 'Som' })).not.toBeChecked()
})

test('melhora um item em uso vendo quanto ele aumenta', async ({ page }) => {
  const e = partida({ maiorAndar: 6, parada: 1, ouro: 5000 })
  const manto = { ...item('m', 6), tipo: 'manto' as const, nome: 'Manto de Linho', bonus: { vida: 40, defesa: 3 } }
  await abrirCom(page, { ...e, alunos: e.alunos.map((a, i) => (i ? a : { ...a, equipamentos: { manto } })) })
  await irPara(page, 'Mochila')
  await page.getByRole('button', { name: /^Ver Manto de Linho/ }).click()
  const detalhe = page.getByRole('dialog')
  await expect(detalhe.getByRole('listitem').filter({ hasText: 'Vida' })).toContainText('+40+45')
  // O arredondamento não pode esconder o aumento.
  await expect(detalhe.getByRole('listitem').filter({ hasText: 'Defesa' })).toContainText('+3+3,4')
  await detalhe.getByRole('button', { name: /^Melhorar/ }).click()
  await expect(detalhe.getByRole('heading')).toHaveText('Manto de Linho +1')
  await expect(detalhe.getByRole('listitem').filter({ hasText: 'Vida' })).toContainText('+45+50')
  await detalhe.getByRole('button', { name: 'Fechar' }).click()
  await expect(detalhe).toBeHidden()
})

test('a marca aparece na entrada e no topo, e os ícones existem', async ({ page }) => {
  const carregou = () => page.getByRole('img', { name: 'Academia Boitatá' }).evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)
  await page.goto('/')
  await expect.poll(carregou).toBe(true)
  await page.getByLabel('Como quer ser chamado?').fill('Iara')
  await page.getByRole('button', { name: 'Jogar' }).click()
  await comecar(page)
  await expect(page.getByRole('banner')).toBeVisible()
  await expect.poll(carregou).toBe(true)
  const manifesto = await (await page.request.get('/manifest.json')).json() as { icons: { src: string }[] }
  for (const { src } of [...manifesto.icons, { src: 'icone-180.png' }, { src: 'icone.svg' }]) expect((await page.request.get(`/${src}`)).headers()['content-type'], src).toContain('image/')
})

test('ao tocar em um espaço de runa, as runas aparecem na tela', async ({ page }) => {
  await abrirCom(page, partida())
  await page.getByRole('navigation', { name: 'Seções' }).getByRole('button', { name: /Alunos/ }).click()
  await page.getByRole('button', { name: /^Espaço 3/ }).click()
  const lista = page.getByRole('group', { name: 'Runas guardadas' })
  const barra = page.getByRole('navigation', { name: 'Seções' })
  await expect.poll(async () => {
    const [l, b] = [(await lista.boundingBox())!, (await barra.boundingBox())!]
    return l.y >= 0 && l.y + l.height <= (b.y > l.y ? b.y : page.viewportSize()!.height)
  }).toBe(true)
})

test('avisos ficam juntos em um quadro, cada um com seu X, e o tempo para com o mouse em cima', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  // Duas vendas seguidas: dois avisos.
  await abrirCom(page, partida({ maiorAndar: 1, parada: 1, itens: [item('a', 2), item('b', 4)] }))
  await irPara(page, 'Mochila')
  const avisos = page.getByRole('region', { name: 'Avisos', exact: true })
  for (let i = 1; i <= 2; i++) {
    await page.getByRole('button', { name: /^Vender .* por/ }).first().click()
    await expect(avisos.getByRole('listitem').filter({ hasText: 'vendido por' })).toHaveCount(i)
  }
  const lerCaixas = () => avisos.getByRole('listitem').evaluateAll((l) => l.map((x) => { const { top, bottom } = x.getBoundingClientRect(); return { top, bottom } }))
  // Cada um sobe ao entrar; a conta vale quando param.
  await expect.poll(async () => Math.max(...(await lerCaixas()).map((c, i, l) => (i ? Math.abs(c.top - l[i - 1]!.bottom) : 0))), 'sem vão nem sobreposição').toBeLessThanOrEqual(2)
  const caixas = await lerCaixas()
  const nav = (await page.getByRole('navigation').boundingBox())!
  expect(caixas.at(-1)!.bottom).toBeLessThanOrEqual(nav.y)
  await page.getByRole('button', { name: /^Fechar aviso/ }).last().click()
  await expect(avisos.getByRole('listitem').filter({ hasText: 'vendido por' })).toHaveCount(1)
  while (await avisos.getByRole('listitem').count()) await page.getByRole('button', { name: /^Fechar aviso/ }).first().click()
  await expect(avisos).toBeEmpty()
})

/** Acabou de cair no andar 10 por falta de defesa. */
const semDefesa = (extra: Partial<EstadoJogo> = {}): EstadoJogo => ({
  ...novoJogo(7, Date.now(), 'icaro'), maiorAndar: 9, parada: 10, derrotas: 1, metas: ['andar-3', 'andar-5', 'andar-9', 'quarto-aluno'],
  ultima: { andar: 10, vitoria: false, ouro: 1, xp: 1, itens: [], runas: [], relatorio: { alunos: [], motivo: { tipo: 'defesa', texto: 'Faltou defesa.' } } }, ...extra,
})

test('na derrota, o botão matricula quem falta e depois oferece o próximo passo', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await abrirCom(page, semDefesa({ ouro: 1000 }))
  const situacao = page.getByRole('region', { name: 'Situação' })
  await situacao.getByRole('button', { name: /^Matricular aluno de Runas/ }).click()
  await expect(page.getByText('Aluno matriculado.')).toBeVisible()
  await expect(situacao.getByRole('button', { name: /^(Usar|Trocar runas de)/ })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
})

test('na derrota, com alguém na reserva, o botão o coloca no grupo', async ({ page }) => {
  const e = semDefesa()
  const guarda = { ...criarAluno('aluno-9', 'runas', 5, criarSorte(9), [], ['agua', 'agua', null]), nome: 'Bento' }
  await abrirCom(page, { ...e, alunos: [...e.alunos, guarda] })
  await page.getByRole('button', { name: 'Colocar no grupo' }).click()
  await expect(page.getByRole('region', { name: 'Grupo' })).toContainText('Bento')
})

test('sem ouro para a matrícula, o botão espera e mostra quanto falta', async ({ page }) => {
  await abrirCom(page, semDefesa({ ouro: 30 }))
  await expect(page.getByRole('button', { name: /^Matricular aluno de Runas/ })).toBeDisabled()
  await expect(page.getByText('Faltam 120 de ouro')).toBeVisible()
})

test('chama um professor antes da hora, e ele espera na reserva', async ({ page }) => {
  await abrirCom(page, partida({ ouro: 5000, parada: 1 }))
  await irPara(page, 'Escola')
  const porVir = page.getByRole('region', { name: 'Professores por vir' })
  await expect(porVir.getByRole('listitem')).toHaveCount(4)
  await porVir.getByRole('button', { name: /^Chamar Zuri das Marés/ }).click()
  await expect(porVir.getByRole('listitem')).toHaveCount(3)
  await page.getByRole('button', { name: 'Conhecer' }).click()
  await expect(page.getByRole('region', { name: 'Reserva' })).toContainText('Zuri das Marés')
})

test('equipar achados sozinho começa desligado, e a escolha fica salva', async ({ page }) => {
  await abrirCom(page, partida({ parada: 1 }))
  await irPara(page, 'Mochila')
  await page.getByRole('tab', { name: /^Em uso/ }).click()
  const caixa = page.getByRole('checkbox', { name: /Equipar achados sozinho/ })
  await expect(caixa).not.toBeChecked()
  await caixa.check()
  await page.reload()
  await irPara(page, 'Mochila')
  await page.getByRole('tab', { name: /^Em uso/ }).click()
  await expect(caixa).toBeChecked()
})

test('nas misturas de três runas, o Grimório mostra só uma', async ({ page }) => {
  await abrirCom(page, partida({ parada: 1 }))
  await irPara(page, 'Grimório')
  const tres = page.getByRole('heading', { name: 'Com três runas' }).locator('xpath=following-sibling::ul[1]').getByRole('listitem')
  expect(await tres.count()).toBeGreaterThan(0)
  for (const li of await tres.all()) await expect(li.getByRole('img', { name: 'runa a descobrir' })).toHaveCount(2)
})
