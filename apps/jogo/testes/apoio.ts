import { criarAluno, criarSorte, gerarItem, novoJogo, type EstadoJogo } from '@boitata/combate'
import { expect, test as base, type Page } from '@playwright/test'

declare global { interface Window { pinta?: boolean } }
/** Liga a pintura da luta; quem compara fotos chama antes de andar o relógio. */
export const pintar = (page: Page, sim = true) => page.evaluate((s) => { window.pinta = s }, sim)

/** Todo teste falha se a página der erro, mesmo que a tela pareça certa. */
export const test = base.extend<{ semErros: void; semVideo: void }>({
  /** Sem placa de vídeo, pintar cada quadro da luta custa mais que o teste inteiro. A cena roda igual; só não chega à tela até alguém pedir. */
  semVideo: [async ({ context }, usar) => {
    if (process.env.CI || process.env.SEM_VIDEO) await context.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype
      const naTela = new WeakMap<WebGL2RenderingContext, boolean>()
      const ligar = gl.bindFramebuffer
      gl.bindFramebuffer = function (alvo, quadro) { naTela.set(this, !quadro); ligar.call(this, alvo, quadro) }
      for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'] as const) {
        const desenhar = gl[k] as (...a: number[]) => void
        // Retratos e texturas guardadas são pintados fora da tela, e esses continuam de verdade.
        Object.assign(gl, { [k]: function (this: WebGL2RenderingContext, ...a: number[]) { if (window.pinta || naTela.get(this) === false) desenhar.apply(this, a) } })
      }
    })
    await usar()
  }, { auto: true }],
  semErros: [async ({ page }, usar, info) => {
    const erros: string[] = []
    page.on('pageerror', (e) => erros.push(e.message))
    page.on('console', (m) => {
      // Com contas, os testes cortam a internet e provocam recusas, e o navegador anota cada uma.
      const esperado = info.project.name === 'contas' && m.text().startsWith('Failed to load resource')
      if (m.type() === 'error' && !esperado) erros.push(m.text()) })
    await usar()
    expect(erros, 'erros na página').toEqual([])
  }, { auto: true }],
})
export { expect }

export const partida = (extra: Partial<EstadoJogo> = {}): EstadoJogo => ({ ...novoJogo(7, Date.now()), ...extra })
export const item = (id: string, andar = 6) => gerarItem(id, andar, criarSorte(3))

/** Partida em que um aluno já pode fazer a Prova de Mestre. */
export function partidaComProva(): EstadoJogo {
  const e = partida({ maiorAndar: 10, parada: 1 })
  const forte = { ...criarAluno('aluno-1', 'elementos', 40, criarSorte(1), [], ['vento', 'vento', null]), equipamentos: { manto: item('m', 20) } }
  return { ...e, alunos: e.alunos.map((a) => (a.id === forte.id ? forte : { ...a, nivel: 6 })), grupo: ['aluno-1', 'heroi-quiteria', 'aluno-2'] }
}

/** Partida de antes de todo grupo precisar de professor: só três alunos. */
export function partidaAntiga(extra: Partial<EstadoJogo> = {}): EstadoJogo {
  const { inicial: _, ...e } = novoJogo(7, Date.now())
  const alunos = (['runas', 'elementos', 'alquimia'] as const).map((m, i) => ({ ...criarAluno(`aluno-${i + 1}`, m, 1, criarSorte(i + 1)), nome: ['Bento', 'Dandara', 'Moema'][i]! }))
  return { ...e, alunos, grupo: alunos.map((a) => a.id), ...extra }
}

export const entrar = async (page: Page, nome = 'Iara') => {
  await page.getByLabel('Como quer ser chamado?').fill(nome)
  await page.getByRole('button', { name: 'Jogar' }).click()
}
/** Confirma o professor que já vem marcado. */
export const comecar = (page: Page) => page.getByRole('button', { name: /^Começar com/ }).click()

/** Abre o jogo com uma partida pronta, como se a pessoa já tivesse jogado neste navegador. */
export async function abrirCom(page: Page, jogo: EstadoJogo) {
  await page.addInitScript((j) => {
    if (localStorage.getItem('academia-boitata-nomes')) return
    localStorage.setItem('academia-boitata-jogador', 'Teste')
    localStorage.setItem('academia-boitata-nomes', '["Teste"]')
    localStorage.setItem('academia-boitata:teste', JSON.stringify({ version: 7, state: { jogo: j, andarEscolhido: null, guia: true } }))
  }, jogo)
  await page.goto('/')
}

export const irPara = (page: Page, aba: string) => page.getByRole('navigation', { name: 'Seções' }).getByRole('button', { name: aba }).click()
