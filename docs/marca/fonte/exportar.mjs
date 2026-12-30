/**
 * Gera as marcas em docs/marca e os arquivos que o jogo usa, a partir dos desenhos desta pasta.
 * Rode na raiz do projeto: node docs/marca/fonte/exportar.mjs
 * As letras viram contorno, então os SVGs não dependem da fonte Caprasimo (licença OFL).
 */
import { chromium } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const aqui = dirname(fileURLToPath(import.meta.url)), saida = resolve(aqui, '..'), raiz = resolve(aqui, '../../..')
const b64 = (p) => readFileSync(p).toString('base64')
const capra = b64(resolve(raiz, 'node_modules/@fontsource/caprasimo/files/caprasimo-latin-400-normal.woff2')), fig = b64(resolve(raiz, 'node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2'))
const letras = readFileSync(resolve(aqui, 'letras.json'), 'utf8')
const PASTAS = { A: 'a-cobra-letra-b', B: 'b-brasao', C: 'c-olho-de-fogo', D: 'd-letreiro', E: 'e-selo', F: 'f-ciclo-de-fogo', G: 'g-mascote', H: 'h-chapeu', I: 'i-placa' }
const NOMES = { A: ['A cobra que vira a letra B', ''], B: ['O brasão da academia', ''], C: ['O olho de fogo', ''] }

const navegador = await chromium.launch({ channel: 'chrome' })
const pagina = await navegador.newPage({ viewport: { width: 1080, height: 930 } })
pagina.on('pageerror', (e) => console.error(e.message))
await pagina.setContent(`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Capra;src:url(data:font/woff2;base64,${capra})}@font-face{font-family:Fig;src:url(data:font/woff2;base64,${fig});font-weight:300 900}
*{box-sizing:border-box;margin:0}body{width:1080px;font-family:Fig;color:#eef6f1;background:#0e2429}svg{overflow:visible;font-family:Capra}
.heroi{height:700px;padding:70px 40px 20px;display:grid;place-items:center;background:radial-gradient(60% 70% at 50% 50%,#2b5f6a,#0e2429);position:relative}.heroi img{max-width:1000px;max-height:600px;width:100%;height:100%;object-fit:contain}
h1{font:400 32px Capra;position:absolute;left:30px;top:24px}h1 span{opacity:.65;font:600 25px Fig;margin-left:10px}
.l{display:grid;grid-template-columns:1fr 1fr 1fr;height:230px}.q{display:flex;align-items:center;justify-content:center;gap:24px;position:relative;padding-bottom:22px}.q small{position:absolute;left:20px;bottom:12px;font-size:20px;opacity:.7;font-weight:600}
.app{width:140px;height:140px;border-radius:32px;display:grid;place-items:center;background:linear-gradient(#2b5f6a,#12313a);box-shadow:0 8px 20px #0008}</style><body><div id="mesa"></div>`)
await pagina.addScriptTag({ content: readFileSync(resolve(aqui, 'marcas-a-c.js'), 'utf8') + '\n' + readFileSync(resolve(aqui, 'marcas-d-i.js'), 'utf8') + `
const LETRAS = ${letras}
/** Troca cada texto pelo contorno das letras, na mesma posição e curva. */
function contornar(svg) {
  for (const t of [...svg.querySelectorAll('text')]) {
    const tam = parseFloat(getComputedStyle(t).fontSize), k = tam / LETRAS.upm, s = t.textContent
    let d = ''
    for (let i = 0; i < t.getNumberOfChars(); i++) {
      const g = LETRAS[s[i]]
      if (!g && s[i].trim()) throw new Error('Falta a letra "' + s[i] + '" em letras.json')
      if (!g || (t.querySelector('tspan')?.textContent === s[i] && t.querySelector('tspan').getAttribute('fill') === 'none' && s.indexOf(s[i]) === i)) continue
      const p = t.getStartPositionOfChar(i), r = t.getRotationOfChar(i) * Math.PI / 180, [c, n] = [Math.cos(r) * k, Math.sin(r) * k]
      let x = 0, y = 0
      for (const [, op, nums] of g.matchAll(/([MLQCHVZ])([^MLQCHVZ]*)/g)) {
        const v = (nums.match(/-?\\d+/g) ?? []).map(Number)
        if (op === 'Z') { d += 'Z'; continue }
        const pares = op === 'H' ? [[v[0], y]] : op === 'V' ? [[x, v[0]]] : Array.from({ length: v.length / 2 }, (_, j) => [v[j * 2], v[j * 2 + 1]])
        ;[x, y] = pares.at(-1)
        d += (op === 'H' || op === 'V' ? 'L' : op) + pares.map(([a, b]) => (p.x + a * c + b * n).toFixed(1) + ' ' + (p.y + a * n - b * c).toFixed(1)).join(' ')
      }
    }
    const novo = document.createElementNS('http://www.w3.org/2000/svg', 'path'), e = getComputedStyle(t)
    novo.setAttribute('d', d)
    novo.setAttribute('fill', t.closest('[fill]').getAttribute('fill'))
    if (t.getAttribute('stroke')) for (const a of ['stroke', 'stroke-width', 'stroke-linejoin', 'paint-order']) novo.setAttribute(a, t.getAttribute(a))
    if (tam > 4) t.replaceWith(novo); else t.remove()
  }
}
/** SVG pronto, recortado rente ao desenho. */
async function fechar(conteudo, folga, caixa) {
  const mesa = document.getElementById('mesa')
  mesa.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="560" viewBox="0 0 1000 560">' + conteudo + '</svg>'
  await new Promise((ok) => setTimeout(ok, 160))
  const svg = mesa.firstElementChild
  contornar(svg)
  const g = svg.getBBox(), v = caixa ?? [g.x - folga, g.y - folga, g.width + folga * 2, g.height + folga * 2]
  svg.setAttribute('viewBox', v.map((n) => +n.toFixed(1)).join(' ')); svg.setAttribute('width', Math.round(v[2])); svg.setAttribute('height', Math.round(v[3]))
  const fundo = getComputedStyle(document.body).getPropertyValue('--fundo') || '#0e2429'
  for (const x of svg.querySelectorAll('defs')) for (const p of [...x.querySelectorAll('path')]) if (!svg.innerHTML.includes('href="#' + p.id + '"')) p.remove()
  const texto = new XMLSerializer().serializeToString(svg).replaceAll('var(--fundo)', fundo).replace(/>\\s+</g, '><')
  mesa.innerHTML = ''
  return texto
}
const interno = (svg) => svg.replace(/^<svg[^>]*>|<\\/svg>$/g, '')
async function logo(k) {
  if (MAIS[k]) return fechar(DEFS + COR + MAIS[k].logo(), 12)
  // As três primeiras têm o nome montado por função própria, que se ajusta sozinha.
  const mesa = document.getElementById('mesa'); mesa.innerHTML = nome(k, 200)
  await new Promise((ok) => setTimeout(ok, 200))
  const s = mesa.firstElementChild, [x, y, w, h] = s.getAttribute('viewBox').split(' ').map(Number), alto = k === 'C' ? 0 : 230
  const e = 520 / w
  const miolo = s.innerHTML
  return fechar((k === 'C' ? DEFS + COR : DEFS + COR + '<g transform="translate(150 0) scale(1.1)">' + EMB[k]() + '</g>') + '<g transform="translate(' + (260 - 260 - x * e) + ' ' + (alto - y * e) + ') scale(' + e + ')">' + miolo + '</g>', 12)
}
const icone = (k) => fechar(DEFS + COR + (MAIS[k] ? MAIS[k].icone() : EMB[k]()), 6)
function quadro(k, titulo, nota, l, i) {
  const u = (s) => 'data:image/svg+xml;utf8,' + encodeURIComponent(s), im = (t) => '<img src="' + u(i) + '" style="width:' + t + 'px;height:' + t + 'px;object-fit:contain">'
  document.getElementById('mesa').innerHTML = '<div class="heroi"><h1>' + k + '. ' + titulo + '<span>' + nota + '</span></h1><img src="' + u(l) + '"></div><div class="l"><div class="q" style="background:#17363c"><div class="app">' + im(112) + '</div><small>Ícone do celular</small></div><div class="q" style="background:#10282e">' + im(92) + im(48) + im(32) + '<small>Pequeno</small></div><div class="q" style="background:#eef0e6;color:#17324a">' + im(130) + '<small>Fundo claro</small></div></div>'
  return Promise.all([...document.images].map((x) => x.decode()))
}` })
await pagina.evaluate(() => document.fonts.load('40px Capra'))

for (const [k, nome] of Object.entries(PASTAS)) {
  const pasta = resolve(saida, nome); mkdirSync(pasta, { recursive: true })
  const [l, i] = [await pagina.evaluate((k) => logo(k), k), await pagina.evaluate((k) => icone(k), k)]
  writeFileSync(resolve(pasta, 'logo.svg'), l); writeFileSync(resolve(pasta, 'icone.svg'), i)
  const [titulo, nota] = NOMES[k] ?? await pagina.evaluate((k) => [MAIS[k].nome, MAIS[k].nota], k)
  await pagina.evaluate((a) => quadro(...a), [k, titulo, nota, l, i])
  await pagina.screenshot({ path: resolve(pasta, 'apresentacao.png') })
  console.log(k, Math.round(l.length / 1024), 'KB,', Math.round(i.length / 1024), 'KB')
}

// A marca escolhida, no jogo.
const jogo = resolve(raiz, 'apps/jogo')
writeFileSync(resolve(jogo, 'src/assets/marca/logo.svg'), await pagina.evaluate(() => logo('G')))
writeFileSync(resolve(jogo, 'src/assets/marca/horizontal.svg'), await pagina.evaluate(() => fechar(DEFS + COR + MAIS.G.horizontal(), 6)))
const mascote = await pagina.evaluate(() => icone('G'))
writeFileSync(resolve(jogo, 'src/assets/marca/mascote.svg'), mascote)
// Android e iPhone arredondam o ícone sozinhos: o fundo vai até a borda, com folga em volta do mascote.
const comFundo = (raio, folga) => pagina.evaluate(([raio, folga]) => fechar('<defs><linearGradient id="fundoI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6b78"/><stop offset="1" stop-color="#12313a"/></linearGradient></defs><rect width="200" height="200" rx="' + raio + '" fill="url(#fundoI)"/><g transform="translate(' + folga + ' ' + folga + ') scale(' + (200 - folga * 2) / 200 + ')">' + DEFS + COR + MAIS.G.icone() + '</g>', 0, [0, 0, 200, 200]), [raio, folga])
writeFileSync(resolve(jogo, 'public/icone.svg'), await comFundo(44, 10))
const cheio = await comFundo(0, 24)
for (const t of [180, 192, 512]) {
  await pagina.setViewportSize({ width: t, height: t })
  await pagina.evaluate(([s, t]) => { document.body.style.width = t + 'px'; document.getElementById('mesa').innerHTML = '<img style="display:block" width="' + t + '" height="' + t + '" src="data:image/svg+xml;utf8,' + encodeURIComponent(s) + '">'; return document.images[0].decode() }, [cheio, t])
  await pagina.screenshot({ path: resolve(jogo, `public/icone-${t}.png`) })
}
await navegador.close()
