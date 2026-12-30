import { criarAluno, criarSorte, gerarItem, novoJogo, type EstadoJogo } from '@boitata/combate'
import { expect, test as base, type Page } from '@playwright/test'

/** Todo teste falha se a página der erro, mesmo que a tela pareça certa. */
export const test = base.extend<{ semErros: void }>({
  semErros: [async ({ page }, usar) => {
    const erros: string[] = []
    page.on('pageerror', (e) => erros.push(e.message))
    page.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()) })
    await usar()
    expect(erros, 'erros na página').toEqual([])
  }, { auto: true }],
})
export { expect }

export const partida = (extra: Partial<EstadoJogo> = {}): EstadoJogo => ({ ...novoJogo(7, Date.now()), ...extra })
export const item = (id: string, andar = 6) => gerarItem(id, andar, criarSorte(3), true)

/** Partida em que o primeiro aluno já pode fazer a Prova de Mestre. */
export function partidaComProva(): EstadoJogo {
  const e = partida({ maiorAndar: 10, parada: 1 })
  const forte = { ...criarAluno('aluno-1', 'elementos', 40, criarSorte(1), [], ['vento', 'vento', null]), equipamentos: { manto: item('m', 20) } }
  return { ...e, alunos: e.alunos.map((a, i) => (i ? { ...a, nivel: 6 } : forte)) }
}

/** Abre o jogo com uma partida pronta, como se a pessoa já tivesse jogado neste navegador. */
export async function abrirCom(page: Page, jogo: EstadoJogo) {
  await page.addInitScript((j) => {
    if (localStorage.getItem('academia-boitata-jogador')) return
    localStorage.setItem('academia-boitata-jogador', 'Teste')
    localStorage.setItem('academia-boitata-nomes', '["Teste"]')
    localStorage.setItem('academia-boitata:teste', JSON.stringify({ version: 7, state: { jogo: j, andarEscolhido: null, guia: true } }))
  }, jogo)
  await page.goto('/')
}

export const irPara = (page: Page, aba: string) => page.getByRole('navigation', { name: 'Seções' }).getByRole('button', { name: aba }).click()
