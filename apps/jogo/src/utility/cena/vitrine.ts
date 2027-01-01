import type { Aluno } from '@boitata/combate'
import { Application } from 'pixi.js'
import { brilho } from './efeitos'
import { desenharAluno } from './figuras/alunos'
import type { Figura } from './figuras/tracos'
import { corDaCapa } from '../enumsAndObject/visual'
import { menosAnimacao } from '../animacao'

export const VITRINE = { largura: 240, altura: 270 }

let pronta: Promise<Application> | null = null
let figura: Figura | null = null
let pedido = 0
let t = 0

/** Uma tela só para a vida toda da página: trocar de aluno redesenha a figura sem criar outro contexto gráfico. */
function abrir() {
  pronta ??= (async () => {
    const app = new Application()
    await app.init({ width: VITRINE.largura, height: VITRINE.altura, backgroundAlpha: 0, antialias: true, resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true, preference: 'webgl', autoStart: false })
    app.ticker.add(() => {
      if (menosAnimacao() && t > 0) return
      t += app.ticker.deltaMS / 1000
      figura?.quadro?.(t)
    })
    return app
  })()
  return pronta
}

/** Mostra o aluno de corpo inteiro dentro do elemento. Devolve como parar. */
export function exibir(aluno: Pick<Aluno, 'id' | 'nome' | 'materia' | 'mestre'>, dentro: HTMLElement) {
  const meu = ++pedido
  void abrir().then((app) => {
    if (meu !== pedido) return
    for (const f of app.stage.removeChildren()) f.destroy({ children: true })
    t = 0
    figura = desenharAluno(aluno.materia, aluno.id, aluno.nome, aluno.mestre)
    const x = VITRINE.largura / 2
    const luz = brilho(corDaCapa(aluno.id, aluno.materia), 300, 0.4)
    luz.position.set(x, 140)
    // No meio do nicho fica o desenho todo, com panela, pássaros e plumas, e não só os pés.
    const { minX, maxX } = figura.raiz.getLocalBounds()
    figura.raiz.position.set(x - ((minX + maxX) / 2) * 1.62, VITRINE.altura - 22)
    figura.raiz.scale.set(1.62)
    app.stage.addChild(luz, figura.raiz)
    app.canvas.setAttribute('aria-hidden', 'true')
    dentro.replaceChildren(app.canvas)
    app.start()
  })
  return () => {
    if (meu !== pedido) return
    pedido++
    void abrir().then((app) => { if (!app.canvas.isConnected) app.stop() })
  }
}
