/** Página só de desenvolvimento: mostra cada figura ampliada. Use ?andar para vê-las andando. */
import type { EspecieInimigo } from '@boitata/combate'
import { Application } from 'pixi.js'
import { desenharAluno } from './utility/cena/figuras/alunos'
import { desenharCriatura } from './utility/cena/figuras/criaturas'
import { desenharInimigo } from './utility/cena/figuras/monstros'

const app = new Application()
await app.init({ width: 1200, height: 1000, background: '#2b4d50', antialias: true, preference: 'webgl' })
document.body.appendChild(app.canvas)
const andando = new URLSearchParams(location.search).has('andar') ? 1 : 0
const alunos = ([['alquimia', 'quiteria'], ['runas', 'zuri'], ['invocacao', 'tico'], ['elementos', 'icaro'], ['ilusao', 'selma']] as const).map(([m, h], i) => desenharAluno(m, `heroi-${h}`, h, i === 1))
const monstros = (['siri', 'gaivota', 'polvora', 'sentinela', 'capitao', 'ipupiara', 'eco-ilusao'] as EspecieInimigo[]).map(desenharInimigo)
alunos.forEach((f, i) => { f.raiz.position.set(130 + i * 215, 320); f.raiz.scale.set(2) })
const xs = [110, 330, 540, 760], K = 2
const criaturas = (['fogo', 'agua', 'vento', 'vida', 'sombra', 'neutro'] as const).map(desenharCriatura)
criaturas.forEach((f, i) => { f.raiz.position.set(1700 + i * 5, 2000); f.raiz.scale.set(1.7) })
monstros.slice(0, 4).forEach((f, i) => { f.raiz.position.set(xs[i]!, 610); f.raiz.scale.set(K) })
monstros.slice(4).forEach((f, i) => { f.raiz.position.set([170, 560, 1040][i]!, 975); f.raiz.scale.set(1.6) })
app.stage.addChild(...monstros.map((f) => f.raiz), ...alunos.map((f) => f.raiz), ...criaturas.map((f) => f.raiz))
let t = 0
app.ticker.add(() => {
  t += app.ticker.deltaMS / 1000
  for (const f of [...alunos, ...monstros, ...criaturas]) { f.passo?.(t * 11, andando); f.quadro?.(t) }
})
