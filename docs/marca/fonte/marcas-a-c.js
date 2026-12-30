const TINTA = '#150f1c'
const f = (n) => n.toFixed(1)
const bez = (p, t) => { const u = 1 - t, [a, b, c, d] = [u*u*u, 3*u*u*t, 3*u*t*t, t*t*t]; return [a*p[0]+b*p[2]+c*p[4]+d*p[6], a*p[1]+b*p[3]+c*p[5]+d*p[7]] }
/** Corpo da cobra: contorno de largura variável ao longo de curvas. */
function corpo(curvas, largura, n = 300) {
  const pts = Array.from({ length: n + 1 }, (_, i) => { const s = (i / n) * curvas.length * 0.99999; return bez(curvas[Math.floor(s)], s % 1) })
  const nor = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b[0]-a[0], dy = b[1]-a[1], l = Math.hypot(dx, dy) || 1; return [-dy/l, dx/l] })
  const w = pts.map((_, i) => largura(i / n))
  const lado = (s, k = 1) => pts.map((p, i) => [p[0] + nor[i][0]*w[i]*s*k, p[1] + nor[i][1]*w[i]*s*k])
  const [e, d] = [lado(1), lado(-1).reverse()]
  return { pts, nor, w, d: 'M' + [...e, ...d].map((p) => p.map(f).join(' ')).join('L') + 'Z', bolas: (extra) => pts.map((p, i) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(w[i] + extra)}"/>`).join('') }
}
/** Labaredas nas costas, do lado `s`. */
const crina = (c, de, ate, passo, s, h) => { let o = ''; const n = c.pts.length - 1; for (let t = de; t < ate; t += passo) { const i = Math.round(t*n), j = Math.min(n, Math.round((t+passo*1.05)*n)), m = Math.min(n, Math.round((t+passo*1.35)*n)); const P = (k, e) => [c.pts[k][0]+c.nor[k][0]*s*(c.w[k]+e), c.pts[k][1]+c.nor[k][1]*s*(c.w[k]+e)]; const a = P(i,-4), b = P(j,-4), q = P(m, h*(0.65+c.w[m]/40)), r = P(i, h*0.55); o += `M${a.map(f)}Q${r.map(f)} ${q.map(f)}Q${P(j,h*0.2).map(f)} ${b.map(f)}Z` } return o }
const olhos = (c, ts, k = 1) => ts.map((t) => { const i = Math.round(t*(c.pts.length-1)), [x,y] = c.pts[i], r = c.w[i]*0.4*k; return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#ffe9a0" stroke="${TINTA}" stroke-width="2.6"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r*0.42)}" fill="${TINTA}"/>` }).join('')
const cabeca = (x, y, k, rot, mono) => { const [A, B, O] = mono ? [mono, mono, mono] : ['#ff9a3c', '#e8432a', '#ffe14f']; const st = `stroke="${mono ? 'none' : TINTA}" stroke-width="4" stroke-linejoin="round"`
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">
  <path d="M8 -20Q14 -46 40 -52Q30 -36 34 -20ZM-8 -20Q-6 -40 14 -50Q8 -34 14 -18Z" fill="${mono ?? '#ffd98a'}" ${st}/>
  <path d="M30 -18Q6 -34 -18 -20Q-34 -16 -50 -4Q-58 4 -50 10Q-26 13 -4 22Q24 30 34 12Q40 -4 30 -18Z" fill="${mono ?? 'url(#gC)'}" ${st}/>
  <path d="M-52 9Q-30 12 -8 16" stroke="${mono ? '#0000' : TINTA}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M-44 10l3 9 5-8zM-30 12l3 8 5-7z" fill="#fff6df" ${st.replace('"4"','"2"')}/>
  <circle cx="-10" cy="-6" r="10.500" fill="${mono ? 'var(--fundo)' : O}" ${st.replace('"4"','"3.4"')}/><ellipse cx="-11" cy="-6" rx="2.600" ry="7.500" fill="${mono ?? TINTA}"/>
  ${mono ? '' : `<path d="M-26 -17Q-12 -24 4 -16" stroke="${TINTA}" stroke-width="4.500" fill="none" stroke-linecap="round"/><circle cx="-46" cy="0" r="2" fill="${TINTA}"/>`}</g>` }
const DEFS = `<defs><linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#e8432a"/></linearGradient><linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd35c"/><stop offset="1" stop-color="#ff5a24"/></linearGradient><linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".45" stop-color="#ffc24a"/><stop offset="1" stop-color="#ff6a3a"/></linearGradient><linearGradient id="gN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23505a"/><stop offset="1" stop-color="#0e2429"/></linearGradient></defs>`

/** A: a cobra se enrola e vira a letra B. */
function emblemaA(mono) {
  const c = corpo([[66,48,112,28,162,46,146,80],[146,80,136,102,108,100,84,102],[84,102,130,96,176,112,166,146],[166,146,156,180,96,176,68,166],[68,166,46,156,52,128,52,84]], (t) => t < 0.72 ? 16 : 16 - (t-0.72)/0.28*12)
  if (mono) return `<g fill="${mono}">${`<path d="${crina(c,0.04,0.36,0.062,-1,17)}${crina(c,0.42,0.7,0.055,-1,17)}"/>`}${c.bolas(0)}</g>${cabeca(62,48,0.92,-8,mono)}`
  return `<path d="${crina(c,0.04,0.36,0.062,-1,17)}${crina(c,0.42,0.7,0.055,-1,17)}" fill="url(#gF)" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/><g fill="${TINTA}">${c.bolas(4)}</g><g fill="url(#gCor)">${c.bolas(0)}</g><path d="M52 92Q38 74 52 50Q54 64 62 70Q66 82 52 92Z" fill="url(#gF)" stroke="${TINTA}" stroke-width="3.400" stroke-linejoin="round"/>${olhos(c,[0.11,0.21,0.4,0.52,0.61,0.7])}${cabeca(62,48,0.92,-8)}`
}
/** B: brasão da escola, com livro, cobra e azulejo. */
function emblemaB(mono) {
  const c = corpo([[100,150,60,140,66,112,100,108],[100,108,140,104,138,72,104,66],[104,66,92,64,86,62,84,58]], (t) => 6 + Math.min(1, t*2.2)*7)
  const esc = 'M100 10L176 28V96Q176 158 100 192Q24 158 24 96V28Z', livro = 'M34 132Q68 118 100 136Q132 118 166 132L156 162Q128 152 100 168Q72 152 44 162Z'
  if (mono) return `<path d="${esc}" fill="none" stroke="${mono}" stroke-width="9" stroke-linejoin="round"/><g fill="${mono}"><path d="${livro}"/>${c.bolas(0)}</g>${cabeca(86,56,0.72,4,mono)}`
  const flor = (x,y) => `<path d="M${x} ${y-8}q5 5 0 8q-5-3 0-8M${x} ${y+8}q5-5 0-8q-5 3 0 8M${x-8} ${y}q5-5 8 0q-3 5-8 0M${x+8} ${y}q-5-5-8 0q3 5 8 0" fill="#2a5fb4"/>`
  let az = ''; for (let i = 0; i < 9; i++) for (let j = 0; j < 10; j++) az += flor(20+i*20, 14+j*20)
  return `<clipPath id="cE"><path d="${esc}"/></clipPath><path d="${esc}" fill="#eef0e6" stroke="${TINTA}" stroke-width="13" stroke-linejoin="round"/><g clip-path="url(#cE)">${az}</g><path d="${esc}" fill="none" stroke="#e2b45c" stroke-width="6" stroke-linejoin="round"/>
  <path d="M100 30L158 44V96Q158 142 100 170Q42 142 42 96V44Z" fill="url(#gN)" stroke="${TINTA}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M62 142C46 130 54 114 62 104C64 112 70 114 72 122C76 118 77 114 77 108C88 122 86 136 78 142ZM126 142C112 132 118 118 127 104C130 113 136 115 137 123C141 119 142 116 142 111C151 124 150 136 142 142Z" fill="url(#gF)" stroke="${TINTA}" stroke-width="3.400" stroke-linejoin="round"/><g fill="${TINTA}">${c.bolas(3.6)}</g><g fill="url(#gCor)">${c.bolas(0)}</g>${olhos(c,[0.42,0.56,0.7],1.05)}${cabeca(86,56,0.72,4)}
  <path d="${livro}" fill="#fff6df" stroke="${TINTA}" stroke-width="5" stroke-linejoin="round"/><path d="M100 136V168M52 140Q74 134 92 144M54 150Q74 144 92 154M148 140Q126 134 108 144M146 150Q126 144 108 154" stroke="#8a6a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`
}
/** C: o olho de fogo do Boitatá, bem simples. */
function emblemaC(mono) {
  const ch = 'M104 8C112 44 168 62 168 122A68 68 0 0 1 32 122C32 88 54 74 60 46C74 56 80 68 80 82C98 62 106 38 104 8Z', olho = 'M46 126Q100 78 154 126Q100 174 46 126Z'
  if (mono) return `<path d="${ch}" fill="${mono}"/><path d="${olho}" fill="var(--fundo)"/><circle cx="100" cy="126" r="22" fill="${mono}"/><ellipse cx="100" cy="126" rx="6" ry="17" fill="var(--fundo)"/>`
  return `<path d="${ch}" fill="url(#gF)" stroke="${TINTA}" stroke-width="8" stroke-linejoin="round"/><path d="M104 40C110 66 150 82 150 124A50 50 0 0 1 50 124C50 102 62 92 68 78C80 88 84 94 86 104C100 86 106 66 104 40Z" fill="#ff3f1c" opacity=".55"/>
  <path d="${olho}" fill="#fffbe0" stroke="${TINTA}" stroke-width="7" stroke-linejoin="round"/><circle cx="100" cy="126" r="22.500" fill="#ffc24a" stroke="${TINTA}" stroke-width="5"/><circle cx="100" cy="126" r="14" fill="#ff6a24"/><ellipse cx="100" cy="126" rx="6" ry="18" fill="${TINTA}"/><circle cx="109" cy="116" r="4.500" fill="#fff"/>`
}
const EMB = { A: emblemaA, B: emblemaB, C: emblemaC }
const COR = '<defs><linearGradient id="gCor" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="185"><stop offset="0" stop-color="#ff9a3c"/><stop offset="1" stop-color="#d9301f"/></linearGradient></defs>'
const emb = (k, tam, mono) => `<svg viewBox="0 0 200 200" width="${tam}" height="${tam}" style="overflow:visible">${mono ? '' : DEFS + COR}${EMB[k](mono)}</svg>`
/** Nome escrito: o acento do último "á" é uma labareda. No caminho C, o "o" é o olho. */
function nome(k, alt, mono, linhaUnica) {
  const id = 'n' + Math.random().toString(36).slice(2, 8), cor = mono ?? 'url(#gT)', tr = mono ? '' : `stroke="${TINTA}" stroke-width="13" stroke-linejoin="round" paint-order="stroke"`
  setTimeout(() => {
    const s = document.getElementById(id), t = s.querySelector('.b'), a = s.querySelector('.a')
    const e = t.getExtentOfChar(6), x = e.x + e.width*0.52
    s.querySelector('.fogo').setAttribute('transform', `translate(${x} 92)`)
    if (k === 'C') { const o = t.getExtentOfChar(1); s.querySelector('.olho').setAttribute('transform', `translate(${o.x + o.width/2 - 50} 74) scale(.5)`) }
    const b = s.getBBox(), m = mono ? 2 : 8; s.setAttribute('viewBox', `${b.x-m} ${b.y-m} ${b.width+m*2} ${b.height+m*2}`); s.setAttribute('height', alt); s.style.width = 'auto'
  }, 60)
  return `<svg id="${id}" height="${alt}" style="overflow:visible;font-family:Capra">${mono ? '' : DEFS + COR}
  <text class="a" x="6" y="44" font-size="46" fill="${mono ?? '#eef6f1'}" ${mono ? '' : `stroke="${TINTA}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"`} letter-spacing="1">Academia</text>
  <text class="b" x="0" y="164" font-size="132" fill="${cor}" ${tr}>B${k === 'C' ? '<tspan fill="none" stroke="none">o</tspan>' : 'o'}itata</text>
  <g class="fogo"><path d="M6 -46C10 -30 24 -26 22 -9C21 5 4 8 -6 1C-17 -7 -12 -19 -7 -26C-3 -22 -2 -19 -2 -15C4 -22 7 -32 6 -46Z" fill="${mono ?? 'url(#gF)'}" ${mono ? '' : `stroke="${TINTA}" stroke-width="5.500" stroke-linejoin="round"`}/></g>
  ${k === 'C' ? `<g class="olho">${emblemaC(mono)}</g>` : ''}</svg>`
}
