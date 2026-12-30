/** Página só de desenvolvimento: mostra cada figura ampliada. Use ?andar para vê-las andando. */
import type { EspecieInimigo } from '@boitata/combate'
import { Application } from 'pixi.js'
import { desenharAluno, desenharCriatura, desenharInimigo } from './utility/cena/desenhos'

const app = new Application()
await app.init({ width: 1200, height: 1000, background: '#2b4d50', antialias: true, preference: 'webgl' })
document.body.appendChild(app.canvas)
const andando = new URLSearchParams(location.search).has('andar') ? 1 : 0
const alunos = (['invocacao', 'ilusao', 'invocacao', 'ilusao', 'invocacao', 'ilusao'] as const).map((m, i) => desenharAluno(m, `aluno-${i + 1}`, ['Luzia', 'Anahí', 'Damiana', 'Bento', 'Tomé', 'Moema'][i]!, i > 3))
const monstros = (['rato', 'morcego', 'vela', 'caixote', 'zelador', 'boitata', 'eco-runas'] as EspecieInimigo[]).map(desenharInimigo)
alunos.forEach((f, i) => { f.raiz.position.set(120 + i * 190, 300); f.raiz.scale.set(2) })
const xs = [110, 330, 540, 760], K = 2
const criaturas = (['fogo', 'agua', 'vento', 'vida', 'sombra', 'neutro'] as const).map(desenharCriatura)
criaturas.forEach((f, i) => { f.raiz.position.set(860 + (i % 3) * 120, 470 + Math.floor(i / 3) * 170); f.raiz.scale.set(1.7) })
monstros.slice(0, 4).forEach((f, i) => { f.raiz.position.set(xs[i]!, 610); f.raiz.scale.set(K) })
monstros.slice(4).forEach((f, i) => { f.raiz.position.set([170, 560, 1040][i]!, 975); f.raiz.scale.set(1.6) })
app.stage.addChild(...monstros.map((f) => f.raiz), ...alunos.map((f) => f.raiz), ...criaturas.map((f) => f.raiz))
let t = 0
app.ticker.add(() => {
  t += app.ticker.deltaMS / 1000
  for (const f of [...alunos, ...monstros, ...criaturas]) { f.passo?.(t * 11, andando); f.quadro?.(t) }
})
