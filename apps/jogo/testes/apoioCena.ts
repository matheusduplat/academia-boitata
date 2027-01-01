import { batalhaDaExpedicao, concluirBatalha, criarAluno, criarHeroi, criarSorte, iniciarExpedicao, type EstadoJogo, type Raridade } from '@boitata/combate'
import type { Page } from '@playwright/test'
import type { Container } from 'pixi.js'
import { abrirCom, expect, partida } from './apoio'

const METAS = ['andar-3', 'feiticos-5', 'andar-5', 'quarto-aluno', 'nivel-6', 'construcao', 'melhoria-2', 'andar-9', 'boitata']

/** Grupo forte, com a primeira luta já sorteada; `serve` escolhe a semente pelo que ela rende. */
export function lutaCom(andar: number, maiorAndar: number, nivel: number, serve: (e: EstadoJogo) => boolean = () => true) {
  for (let semente = 1; semente < 4000; semente++) {
    const base = partida({ maiorAndar, parada: andar, semente, metas: METAS })
    const e = iniciarExpedicao({ ...base, alunos: base.alunos.map((a, i) => (a.heroi ? { ...criarHeroi(a.heroi, nivel), runas: a.runas } : { ...criarAluno(a.id, a.materia, nivel, criarSorte(i + 1), [], a.runas), nome: a.nome })) })
    if (serve(concluirBatalha(e))) return e
  }
  throw new Error('Nenhuma semente serve')
}
export const rende = (r: Raridade) => (e: EstadoJogo) => !!e.ultima?.vitoria && e.ultima.itens[0]?.raridade === r
export const venceu = (e: EstadoJogo) => !!e.ultima?.vitoria
export const eventosDe = (e: EstadoJogo) => batalhaDaExpedicao(e.expedicao!).eventos

/** Sem navegador não há onde pintar; para medir, basta o tamanho das peças. */
export function semPintura() {
  const g = new Proxy({}, { get: () => () => {}, set: () => true })
  Object.assign(globalThis, { document: { createElement: () => ({ width: 0, height: 0, getContext: () => g }) }, Path2D: class {} })
}
export const pose = (c: Container) => { c.onRender?.(null!); for (const f of c.children) pose(f) }


declare global { interface Window { escritos: { t: number; texto: string }[] } }

/** O texto da cena é um desenho: o teste escuta o que ela manda escrever. O relógio parado deixa cada quadro igual em toda rodada. */
export async function abrir(page: Page, jogo: EstadoJogo) {
  await page.addInitScript(() => {
    window.escritos = []
    for (const c of [CanvasRenderingContext2D, OffscreenCanvasRenderingContext2D]) {
      const escrever = c.prototype.fillText
      c.prototype.fillText = function (this: CanvasRenderingContext2D & OffscreenCanvasRenderingContext2D, texto: string, ...resto: [number, number]) { window.escritos.push({ t: performance.now(), texto }); escrever.call(this, texto, ...resto) }
    }
  })
  // Parado antes de a página abrir: numa máquina lenta, um relógio solto correria a luta enquanto o teste espera.
  await page.clock.install({ time: jogo.ultimaVez })
  // Com folga: o relógio anda entre as duas linhas, e parar em um instante já passado dá erro.
  await page.clock.pauseAt(jogo.ultimaVez + 5000)
  await abrirCom(page, jogo)
  await expect.poll(async () => { await page.clock.runFor(20); return page.locator('canvas').count() }, { intervals: [30] }).toBeGreaterThan(0)
}
/** O que a primeira luta entrega. */
export const achadoDe = (e: EstadoJogo) => concluirBatalha(e).ultima!.itens[0]!.nome

export const quando = (page: Page, texto: string) => page.evaluate((t) => window.escritos.find((e) => e.texto === t)?.t ?? null, texto)
/** Anda o relógio até o texto aparecer na cena. */
export async function ate(page: Page, texto: string, segundos: number) {
  for (let i = 0; i < segundos * 5; i++) {
    if (await quando(page, texto) !== null) return
    await page.clock.runFor(200)
  }
  throw new Error(`"${texto}" não apareceu em ${segundos} s`)
}
export const foto = async (page: Page) => (await page.locator('canvas').first().screenshot()).toString('base64')
/** Pontos bem diferentes entre duas fotos, em cada dez mil; a placa de vídeo muda alguns por um triz, e esses não contam. */
export const diferenca = (page: Page, a: string, b: string) => page.evaluate(async (fotos) => {
  const [x, y] = await Promise.all(fotos.map(async (f) => {
    const i = new Image()
    i.src = `data:image/png;base64,${f}`
    await i.decode()
    const c = new OffscreenCanvas(i.width, i.height).getContext('2d')!
    c.drawImage(i, 0, 0)
    return c.getImageData(0, 0, i.width, i.height).data
  }))
  let n = 0
  for (let i = 0; i < x!.length; i += 4) if (Math.abs(x![i]! - y![i]!) + Math.abs(x![i + 1]! - y![i + 1]!) + Math.abs(x![i + 2]! - y![i + 2]!) > 30) n++
  return (n / x!.length) * 40_000
}, [a, b])
