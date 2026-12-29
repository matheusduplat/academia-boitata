/** Página só de desenvolvimento: mostra cada figura ampliada. Use ?andar para vê-las andando. */
import type { EspecieInimigo } from '@boitata/combate'
import { Application } from 'pixi.js'
import { desenharAluno, desenharInimigo } from './utility/cena/desenhos'

const app = new Application()
await app.init({ width: 1200, height: 1000, background: '#2b4d50', antialias: true, preference: 'webgl' })
document.body.appendChild(app.canvas)
const andando = new URLSearchParams(location.search).has('andar') ? 1 : 0
const alunos = (['runas', 'elementos', 'alquimia', 'runas', 'elementos', 'alquimia'] as const).map((m, i) => desenharAluno(m, `aluno-${i + 1}`, ['Luzia', 'Anahí', 'Damiana', 'Bento', 'Tomé', 'Moema'][i]!, i > 3))
const monstros = (['rato', 'morcego', 'vela', 'caixote', 'zelador', 'boitata', 'eco-runas'] as EspecieInimigo[]).map(desenharInimigo)
alunos.forEach((f, i) => { f.raiz.position.set(120 + i * 190, 300); f.raiz.scale.set(2) })
const xs = [110, 330, 540, 760], K = 2
monstros.slice(0, 4).forEach((f, i) => { f.raiz.position.set(xs[i]!, 610); f.raiz.scale.set(K) })
monstros.slice(4).forEach((f, i) => { f.raiz.position.set([170, 560, 1040][i]!, 975); f.raiz.scale.set(1.6) })
app.stage.addChild(...monstros.map((f) => f.raiz), ...alunos.map((f) => f.raiz))
let t = 0
app.ticker.add(() => {
  t += app.ticker.deltaMS / 1000
  for (const f of [...alunos, ...monstros]) { f.passo?.(t * 11, andando); f.quadro?.(t) }
})
