/** Página só de desenvolvimento: as figuras ampliadas, ao lado de um aluno. ?quem=rato,vela,raposinha-fogo escolhe; ?pose=andar, golpe, recuo, feitico ou queda; ?t= para no tempo. */
import type { Elemento, EspecieInimigo } from '@boitata/combate'
import { Application, Graphics } from 'pixi.js'
import { desenharAluno } from './utility/cena/figuras/alunos'
import { desenharCriatura } from './utility/cena/figuras/criaturas'
import { desenharInimigo } from './utility/cena/figuras/monstros'

const busca = new URLSearchParams(location.search)
const quem = (busca.get('quem') ?? 'rato,morcego,vela,caixote,zelador').split(',') as EspecieInimigo[]
const [pose, parado] = [busca.get('pose'), busca.get('t')]
const K = Number(busca.get('k') ?? 2)
const app = new Application()
const ALTO = 230 * K
const figuras = [desenharAluno('elementos', 'aluno-1', 'Tomé', false), ...quem.map((q) => (q.startsWith('raposinha-') ? desenharCriatura(q.slice(10) as Elemento) : desenharInimigo(q)))]
const larguras = figuras.map((f) => Math.max(75, f.raio * 2 + 50) * K)
await app.init({ width: larguras.reduce((a, b) => a + b, 0), height: ALTO, background: '#2b4d50', antialias: true, preference: 'webgl' })
document.body.appendChild(app.canvas)
let x = 0
figuras.forEach((f, i) => {
  f.raiz.position.set(x + larguras[i]! / 2, ALTO - 14 * K)
  f.raiz.scale.set(K)
  x += larguras[i]!
  // A altura que a cena usa para a barra de vida.
  app.stage.addChild(new Graphics().rect(f.raiz.x - f.raio * K, f.raiz.y - f.altura * K, f.raio * 2 * K, 1).fill({ color: '#ffffff', alpha: 0.5 }), f.raiz)
})
let t = Number(parado ?? 0)
app.ticker.add(() => {
  if (parado === null) t += app.ticker.deltaMS / 1000
  for (const f of figuras) {
    f.passo?.(t * 11, pose === 'andar' ? 1 : 0)
    if (f.braco) f.braco.rotation = pose === 'golpe' ? -0.9 : pose === 'recuo' ? 0.9 : 0
    if (pose === 'feitico') f.raiz.y = ALTO - 14 * K - 12 * K
    if (pose === 'queda') f.raiz.scale.set(K * 1.15, K * 0.55)
    f.quadro?.(t)
  }
})
