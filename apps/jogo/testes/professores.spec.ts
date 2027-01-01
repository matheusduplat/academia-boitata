import { criarAluno, criarHeroi, criarSorte, faltaNoGrupo, grupoAtual, HEROIS, INICIOS, type EstadoJogo } from '@boitata/combate'
import type { Page } from '@playwright/test'
import { abrirCom, comecar, entrar, expect, irPara, partida, partidaAntiga, test } from './apoio'

const TITULO = 'Quem vai ensinar com você?'
const grupo = (page: Page) => page.getByRole('region', { name: 'Grupo' })
const reserva = (page: Page) => page.getByRole('region', { name: 'Reserva' })
const guardado = (page: Page, nome = 'teste') => page.evaluate((c) => localStorage.getItem(c), `academia-boitata:${nome}`)
const jogoDe = async (page: Page, nome?: string) => (JSON.parse((await guardado(page, nome))!) as { state: { jogo: EstadoJogo } }).state.jogo
const nomes = async (page: Page) => { const e = await jogoDe(page); return grupoAtual(e).map((a) => a.nome) }
const tocar = (page: Page, nome: string) => page.locator('label').filter({ hasText: nome }).click()
const semSobra = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

test.describe('escolha do professor', () => {
  for (const { id, chegam } of INICIOS) {
    test(`${HEROIS[id].nome}: mostra quem vem junto e começa com eles, vencendo o primeiro andar`, async ({ page }) => {
      await page.goto('/')
      await entrar(page)
      await expect(page.getByRole('heading', { name: TITULO })).toBeVisible()
      await tocar(page, HEROIS[id].nome)
      const sobre = page.getByRole('region', { name: `Sobre ${HEROIS[id].nome}` })
      const alunos = await sobre.getByRole('listitem').locator('strong').allTextContents()
      expect(alunos).toHaveLength(2)
      // Tocar só mostra: nada começou.
      expect(await guardado(page, 'iara')).toBeNull()
      await page.getByRole('button', { name: `Começar com ${HEROIS[id].nome}` }).click()
      for (const nome of [HEROIS[id].nome, ...alunos]) await expect(grupo(page)).toContainText(nome)
      expect((await jogoDe(page, 'iara')).inicial).toBe(id)
      await expect.poll(async () => (await jogoDe(page, 'iara')).maiorAndar, { timeout: 75_000 }).toBeGreaterThan(0)
      expect(chegam).not.toContain(id)
    })
  }

  test('dá para escolher só com o teclado, e cada opção diz nome e matéria', async ({ page }) => {
    await page.goto('/')
    await entrar(page)
    const opcoes = page.getByRole('group', { name: 'Professor do começo' }).getByRole('radio')
    await expect(opcoes).toHaveCount(INICIOS.length)
    await expect(page.getByRole('radio', { name: 'Dona Quitéria, professora de Alquimia' })).toBeChecked()
    await opcoes.first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('radio', { name: /^Zuri das Marés, .* de Runas/ })).toBeChecked()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'Começar com Zuri das Marés' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(grupo(page)).toContainText('Zuri das Marés')
  })

  test('recarregar no meio volta à escolha, sem luta por trás', async ({ page }) => {
    await page.clock.install()
    await page.goto('/')
    await entrar(page)
    await tocar(page, 'Ícaro Lampião')
    await page.clock.runFor(60_000)
    await expect(page.locator('canvas')).toHaveCount(0)
    expect(await guardado(page, 'iara')).toBeNull()
    await page.reload()
    await expect(page.getByRole('heading', { name: TITULO })).toBeVisible()
    expect(await guardado(page, 'iara')).toBeNull()
    await comecar(page)
    await page.reload()
    await expect(grupo(page)).toBeVisible()
    await expect(page.getByRole('alertdialog')).toBeHidden()
  })

  test('apagar o progresso passa pela escolha, e recarregar ali não traz o antigo de volta', async ({ page }) => {
    await abrirCom(page, partida({ ouro: 777, maiorAndar: 5, parada: 5 }))
    await page.getByRole('button', { name: 'Ajustes' }).click()
    await page.getByRole('button', { name: 'Apagar progresso' }).click()
    await page.getByRole('button', { name: 'Apagar e recomeçar' }).click()
    await expect(page.getByRole('heading', { name: TITULO })).toBeVisible()
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.reload()
    await tocar(page, 'Zuri das Marés')
    await comecar(page)
    await expect(grupo(page)).toContainText('Zuri das Marés')
    expect(await jogoDe(page)).toMatchObject({ inicial: 'zuri', maiorAndar: 0 })
  })

  test('dá para trocar de jogador sem escolher', async ({ page }) => {
    await page.goto('/')
    await entrar(page)
    await page.getByRole('button', { name: /Trocar de jogador/ }).click()
    await expect(page.getByLabel('Como quer ser chamado?')).toBeVisible()
  })

  /** Escolhe o arquivo no botão discreto e responde que sim. */
  async function restaurar(page: Page, jogo: EstadoJogo, espera: string | RegExp) {
    const [seletor] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Já joguei antes: restaurar cópia' }).click()])
    await seletor.setFiles({ name: 'copia.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ version: 7, state: { jogo, andarEscolhido: null, guia: true } })) })
    const pergunta = page.getByRole('alertdialog', { name: 'Restaurar esta cópia?' })
    await expect(pergunta).toContainText(espera)
    return pergunta
  }

  test('em navegador novo, restaura a cópia sem escolher professor nem render Soneca', async ({ page }) => {
    const copia = { ...partida({ maiorAndar: 5, parada: 1, ouro: 54_321 }), ultimaVez: Date.now() - 5 * 3600_000 }
    await page.goto('/')
    await entrar(page)
    // Cancelar não começa nada.
    let pergunta = await restaurar(page, copia, 'Iara continua de onde a cópia parou.')
    await expect(pergunta).not.toContainText('Não dá para desfazer')
    await pergunta.getByRole('button', { name: 'Cancelar' }).click()
    await expect(pergunta).toBeHidden()
    expect(await guardado(page, 'iara')).toBeNull()
    pergunta = await restaurar(page, copia, 'Iara continua')
    await Promise.all([page.waitForEvent('load'), pergunta.getByRole('button', { name: 'Restaurar' }).click()])
    for (const { nome } of copia.alunos) await expect(grupo(page)).toContainText(nome)
    await expect(page.getByRole('heading', { name: TITULO })).toBeHidden()
    await expect(page.getByRole('alertdialog')).toBeHidden()
    const depois = await jogoDe(page, 'iara')
    expect(depois.maiorAndar).toBeGreaterThanOrEqual(5)
    expect(depois.ouro).toBeGreaterThanOrEqual(54_321)
    expect(depois.ouro).toBeLessThan(55_321)
  })

  test('restaurar por cima do progresso que não abriu e não coube em cópia avisa que ele se perde', async ({ page }) => {
    await page.addInitScript(() => {
      if (localStorage.getItem('academia-boitata-nomes')) return
      const c = 'academia-boitata:teste'
      for (const [k, v] of Object.entries({ 'academia-boitata-jogador': 'Teste', 'academia-boitata-nomes': '["Teste"]', [c]: 'estragado', [`${c}:copia`]: 'um', [`${c}:copia-2`]: 'dois', [`${c}:copia-3`]: 'três' })) localStorage.setItem(k, v)
    })
    await page.goto('/')
    const pergunta = await restaurar(page, partida({ maiorAndar: 5, parada: 1 }), /O progresso antigo que não abriu também será trocado, e não há cópia dele\. Não dá para desfazer\./)
    expect(await guardado(page)).toBe('estragado')
    await Promise.all([page.waitForEvent('load'), pergunta.getByRole('button', { name: 'Restaurar' }).click()])
    await expect(grupo(page)).toContainText('Dona Quitéria')
  })

  test('no celular, nenhum aviso cobre os botões da escolha', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await abrirCom(page, partidaAntiga({ maiorAndar: 3, parada: 1 }))
    await expect(page.getByText('Agora todo grupo tem professor e aluno')).toBeVisible()
    await page.getByRole('button', { name: 'Ajustes' }).click()
    await page.getByRole('button', { name: 'Apagar progresso' }).click()
    await page.getByRole('button', { name: 'Apagar e recomeçar' }).click()
    await expect(page.getByRole('heading', { name: TITULO })).toBeVisible()
    await expect(page.locator('[data-aviso]')).toHaveCount(0)
    const restaurar = page.getByRole('button', { name: 'Já joguei antes: restaurar cópia' })
    const [seletor] = await Promise.all([page.waitForEvent('filechooser'), restaurar.click()])
    await seletor.setFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('nada') })
    const aviso = page.locator('[data-aviso]')
    await expect(aviso).toContainText('Este arquivo não é uma cópia do jogo')
    await page.waitForTimeout(600)
    const a = (await aviso.boundingBox())!
    for (const b of [restaurar, page.getByRole('button', { name: /^Começar com/ })]) expect((await b.boundingBox())!.y).toBeGreaterThan(a.y + a.height)
  })

  for (const [width, height] of [[375, 812], [320, 640], [1366, 768]] as const) {
    test(`cabe em ${width}x${height}, com o botão de começar sempre à vista`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      await entrar(page)
      for (const { id } of INICIOS) {
        await tocar(page, HEROIS[id].nome)
        expect(await semSobra(page), id).toBeLessThanOrEqual(0)
        await expect(page.getByRole('button', { name: /^Começar com/ })).toBeInViewport({ ratio: 1 })
      }
    })
  }
})

test.describe('partidas de antes', () => {
  test('sem professor: a Quitéria chega no nível do grupo, avisa uma vez, e nada se perde', async ({ page }) => {
    const base = partidaAntiga({ maiorAndar: 7, parada: 1, ouro: 4321 })
    const antiga = { ...base, alunos: base.alunos.map((a) => ({ ...a, nivel: 9 })) }
    await abrirCom(page, antiga)
    await expect(page.getByRole('heading', { name: TITULO })).toBeHidden()
    await expect(page.getByText('Dona Quitéria entrou no seu grupo.')).toBeVisible()
    for (const { nome } of antiga.alunos) await expect(grupo(page)).toContainText(nome)
    const depois = await jogoDe(page)
    expect(depois.alunos.find((a) => a.heroi)).toMatchObject({ heroi: 'quiteria', nivel: 9 })
    expect(depois.inicial).toBeUndefined()
    await page.reload()
    await expect(grupo(page)).toContainText('Dona Quitéria')
    await expect(page.getByText('Agora todo grupo tem professor e aluno')).toBeHidden()
    expect((await jogoDe(page)).alunos).toHaveLength(4)
  })

  test('quatro alunos com professor na reserva: troca um só e diz quem', async ({ page }) => {
    const base = partidaAntiga({ maiorAndar: 7, parada: 1 })
    const quarto = { ...criarAluno('aluno-4', 'ilusao', 1, criarSorte(4)), nome: 'Tainá' }
    await abrirCom(page, { ...base, alunos: [...base.alunos, quarto, criarHeroi('zuri', 5)], grupo: [...base.grupo, 'aluno-4'] })
    const aviso = page.getByText(/^Zuri das Marés entrou no lugar de (Bento|Dandara|Moema|Tainá), que espera na reserva/)
    await expect(aviso).toBeVisible()
    const saiu = /lugar de (\S+),/.exec((await aviso.textContent())!)![1]!
    const agora = await nomes(page)
    expect(agora).toHaveLength(4)
    expect([...agora, saiu].sort()).toEqual(['Bento', 'Dandara', 'Moema', 'Tainá', 'Zuri das Marés'])
  })

  test('dois professores no grupo: fica um, entra um aluno no lugar do outro, e o jogo conta', async ({ page }) => {
    const base = partidaAntiga({ maiorAndar: 7, parada: 1 })
    await abrirCom(page, { ...base, alunos: [...base.alunos, criarHeroi('quiteria', 5), criarHeroi('zuri', 5)], grupo: ['aluno-2', 'heroi-quiteria', 'heroi-zuri'] })
    await expect(page.getByText('Agora só um professor luta por vez')).toBeVisible()
    const e = await jogoDe(page)
    expect(faltaNoGrupo(grupoAtual(e))).toBeNull()
    expect(e.grupo).toHaveLength(3)
    await page.reload()
    await expect(grupo(page)).toBeVisible()
    await expect(page.getByText('Agora só um professor luta por vez')).toBeHidden()
  })

  test('com a Soneca aberta, nenhum aviso cobre o "Continuar"; eles vêm depois', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    const base = partidaAntiga({ maiorAndar: 7, parada: 1, ultimaVez: Date.now() - 8 * 3600_000 })
    const quarto = { ...criarAluno('aluno-4', 'ilusao', 1, criarSorte(4)), nome: 'Tainá' }
    // Há metas por receber e uma professora que sobe de nível: dois avisos querendo aparecer logo ao abrir.
    await abrirCom(page, { ...base, alunos: [...base.alunos, quarto].map((a) => ({ ...a, nivel: 20 })).concat(criarHeroi('zuri', 3)), grupo: [...base.grupo, 'aluno-4'] })
    const continuar = page.getByRole('alertdialog').getByRole('button', { name: 'Continuar' })
    await expect(continuar).toBeVisible()
    await page.waitForTimeout(1500)
    await expect(page.locator('[data-aviso]')).toHaveCount(0)
    await continuar.click()
    await expect(page.getByText(/Zuri das Marés entrou no lugar de .* Para acompanhar o grupo, subiu para o nível \d+\./)).toBeVisible()
    await expect(page.getByText(/metas cumpridas!/)).toBeVisible()
  })

  test('formação que já vale abre como estava, sem aviso', async ({ page }) => {
    const base = partidaAntiga({ maiorAndar: 7, parada: 1 })
    await abrirCom(page, { ...base, alunos: [...base.alunos, criarHeroi('zuri', 5)], grupo: ['aluno-3', 'heroi-zuri'] })
    await expect(grupo(page)).toContainText('Zuri das Marés')
    expect(await nomes(page)).toEqual(['Moema', 'Zuri das Marés'])
    await expect(page.getByText('Agora todo grupo tem professor e aluno')).toBeHidden()
  })
})

test.describe('aba Alunos', () => {
  const ALUNA = 'Tainá', OUTRO = 'Zuri das Marés'
  /** Grupo cheio, com um professor só; na reserva, uma aluna e outro professor. */
  const cheio = () => {
    const e = partida({ maiorAndar: 7, parada: 1 })
    const [q, a, b] = e.alunos
    const c = { ...criarAluno('aluno-3', 'invocacao', 1, criarSorte(3)), nome: 'Bento' }
    return { ...e, alunos: [q!, { ...a!, nome: 'Moema' }, { ...b!, nome: 'Dandara' }, c, { ...criarAluno('aluno-4', 'ilusao', 1, criarSorte(4)), nome: ALUNA }, criarHeroi('zuri', 3)], grupo: ['heroi-quiteria', 'aluno-1', 'aluno-2', 'aluno-3'] }
  }
  const carta = (page: Page, onde: 'Grupo' | 'Reserva', nome: string) => page.getByRole('region', { name: onde }).getByRole('button', { name: new RegExp(`^(Trocar com )?${nome}, `) })

  test('mostra quem é professor e quem é aluno', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await abrirCom(page, cheio())
    await irPara(page, 'Alunos')
    await expect(grupo(page)).toContainText('1 professor e 3 alunos')
    await expect(carta(page, 'Grupo', 'Dona Quitéria')).toHaveAccessibleName(/Professora de Alquimia/)
    await expect(carta(page, 'Grupo', 'Dona Quitéria').getByText('Professora', { exact: true })).toBeVisible()
    await expect(carta(page, 'Grupo', 'Moema').getByText('Aluna', { exact: true })).toBeVisible()
    expect(await semSobra(page)).toBeLessThanOrEqual(0)
  })

  test('o último professor e o último aluno não saem, e o jogo diz por quê', async ({ page }) => {
    await abrirCom(page, { ...cheio(), grupo: ['heroi-quiteria', 'aluno-1'] })
    await irPara(page, 'Alunos')
    for (const [nome, falta] of [['Dona Quitéria', 'professor'], ['Moema', 'aluno']] as const) {
      await carta(page, 'Grupo', nome).click()
      await page.getByRole('button', { name: 'Tirar', exact: true }).click()
      await expect(page.getByText(`Todo grupo precisa de um ${falta}: para tirar ${nome}, coloque outro no lugar.`)).toBeVisible()
    }
    expect(await nomes(page)).toEqual(['Dona Quitéria', 'Moema'])
  })

  test('trocar por toque só oferece quem mantém o grupo certo', async ({ page }) => {
    await abrirCom(page, cheio())
    await irPara(page, 'Alunos')
    await carta(page, 'Grupo', 'Dona Quitéria').click()
    await page.getByRole('button', { name: 'Trocar pela reserva' }).click()
    await expect(reserva(page)).toContainText('Precisa ser outro professor')
    await expect(carta(page, 'Reserva', OUTRO)).toHaveAccessibleName(/^Trocar com/)
    await expect(carta(page, 'Reserva', ALUNA)).not.toHaveAccessibleName(/^Trocar com/)
    // Tocar em quem não serve explica e deixa escolher de novo.
    await carta(page, 'Reserva', ALUNA).click()
    await expect(page.getByText('Todo grupo precisa de um professor')).toBeVisible()
    await carta(page, 'Reserva', OUTRO).click()
    await expect.poll(() => nomes(page)).toEqual([OUTRO, 'Moema', 'Dandara', 'Bento'])

    // No outro sentido: quem vem da reserva não pode tirar o único professor.
    await page.getByRole('button', { name: `Trocar ${ALUNA} com alguém do grupo` }).click()
    await expect(grupo(page)).toContainText(`${OUTRO} fica: todo grupo precisa de um professor.`)
    await expect(carta(page, 'Grupo', OUTRO)).not.toHaveAccessibleName(/^Trocar com/)
    await carta(page, 'Grupo', 'Bento').click()
    await expect.poll(() => nomes(page)).toEqual([OUTRO, 'Moema', 'Dandara', ALUNA])
  })

  test('com vaga no grupo, o professor da reserva troca com o de agora em vez de entrar junto', async ({ page }) => {
    await abrirCom(page, { ...cheio(), grupo: ['heroi-quiteria', 'aluno-1'] })
    await irPara(page, 'Alunos')
    await page.getByRole('button', { name: `Trocar Dona Quitéria por ${OUTRO}` }).click()
    await expect(page.getByText(`${OUTRO} entrou no lugar de Dona Quitéria.`)).toBeVisible()
    expect(await nomes(page)).toEqual([OUTRO, 'Moema'])
  })

  test('na Batalha, só o professor leva a faixa com o cargo', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await abrirCom(page, cheio())
    await expect(grupo(page).getByText('Professora', { exact: true })).toHaveCount(1)
    await expect(grupo(page).getByRole('listitem').filter({ hasText: 'Dona Quitéria' })).toContainText('Professora')
    const [faixa, nome] = [await grupo(page).getByText('Professora', { exact: true }).boundingBox(), await grupo(page).getByText('Dona Quitéria', { exact: true }).boundingBox()]
    expect(faixa!.y + faixa!.height, 'a faixa não cobre o nome').toBeLessThanOrEqual(nome!.y)
  })

  test('pelo teclado, o foco vai para a primeira troca possível e volta ao cancelar', async ({ page }) => {
    await abrirCom(page, cheio())
    await irPara(page, 'Alunos')
    const daReserva = page.getByRole('button', { name: `Trocar ${ALUNA} com alguém do grupo` })
    await daReserva.focus()
    await page.keyboard.press('Enter')
    // Quitéria é a única professora: o primeiro que pode sair é um aluno.
    await expect(carta(page, 'Grupo', 'Moema')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(daReserva).toBeFocused()

    await carta(page, 'Grupo', 'Dona Quitéria').click()
    const daFicha = page.getByRole('button', { name: 'Trocar pela reserva' })
    await daFicha.focus()
    await page.keyboard.press('Enter')
    await expect(carta(page, 'Reserva', OUTRO)).toBeFocused()
    await page.getByRole('button', { name: 'Cancelar' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: 'Trocar pela reserva' })).toBeFocused()

    // Trocando, o foco acompanha quem entrou.
    await daReserva.focus()
    await page.keyboard.press('Enter')
    await expect(carta(page, 'Grupo', 'Moema')).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(carta(page, 'Grupo', ALUNA)).toBeFocused()
    expect(await nomes(page)).toEqual(['Dona Quitéria', ALUNA, 'Dandara', 'Bento'])
  })

  test('no computador, o painel da batalha mostra os nomes inteiros', async ({ page }) => {
    const e = cheio()
    await abrirCom(page, { ...e, alunos: [...e.alunos, criarHeroi('selma', 3)].map((a) => ({ ...a, nivel: 14 })), grupo: ['heroi-selma', 'aluno-1', 'aluno-2', 'aluno-3'] })
    for (const width of [1366, 1024]) {
      await page.setViewportSize({ width, height: 768 })
      await expect(grupo(page)).toContainText('Selma Espelho')
      expect(await grupo(page).locator('li strong').evaluateAll((l) => l.filter((s) => s.scrollWidth > s.clientWidth || s.scrollHeight > s.clientHeight + 1).map((s) => s.textContent)), String(width)).toEqual([])
    }
  })

  test('sem outro professor para entrar, a troca explica em vez de abrir uma escolha vazia', async ({ page }) => {
    const e = cheio()
    await abrirCom(page, { ...e, alunos: e.alunos.filter((a) => a.heroi !== 'zuri') })
    await irPara(page, 'Alunos')
    await carta(page, 'Grupo', 'Dona Quitéria').click()
    await page.getByRole('button', { name: 'Trocar pela reserva' }).click()
    await expect(page.getByText('Todo grupo precisa de um professor')).toBeVisible()
    await expect(page.getByText('Quem entra no lugar')).toBeHidden()
  })

  test('arrastar segue a mesma regra', async ({ page, isMobile }) => {
    test.skip(isMobile, 'com o dedo o gesto é outro; a regra é a mesma função')
    await page.setViewportSize({ width: 1366, height: 1000 })
    await abrirCom(page, cheio())
    await irPara(page, 'Alunos')
    const arrastar = async (quem: string, para: string) => {
      const [a, b] = [(await carta(page, 'Reserva', quem).boundingBox())!, (await carta(page, 'Grupo', para).boundingBox())!]
      await page.mouse.move(a.x + a.width / 2, a.y + 40)
      await page.mouse.down()
      await page.mouse.move(a.x + a.width / 2 + 20, a.y + 20, { steps: 4 })
      await page.mouse.move(b.x + b.width / 2, b.y + 50, { steps: 8 })
      await page.mouse.up()
    }
    await arrastar(ALUNA, 'Dona Quitéria')
    await expect(page.getByText('Todo grupo precisa de um professor: para tirar Dona Quitéria')).toBeVisible()
    expect(await nomes(page)).toEqual(['Dona Quitéria', 'Moema', 'Dandara', 'Bento'])
    await arrastar(OUTRO, 'Dona Quitéria')
    await expect.poll(() => nomes(page)).toEqual([OUTRO, 'Moema', 'Dandara', 'Bento'])
  })

  test('o que está salvo sempre cumpre a regra depois de montar o melhor grupo', async ({ page }) => {
    const e = cheio()
    await abrirCom(page, { ...e, alunos: e.alunos.map((a) => (a.heroi ? a : { ...a, nivel: 12 })) })
    await irPara(page, 'Alunos')
    await page.getByRole('button', { name: 'Montar o melhor grupo' }).click()
    await expect(page.getByText('Grupo montado.')).toBeVisible()
    expect(faltaNoGrupo(grupoAtual(await jogoDe(page)))).toBeNull()
  })
})
