import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { criarConta, montarServidor, type Servidor } from './apoio.ts'

let s: Servidor
const telas = mkdtempSync(join(tmpdir(), 'boitata-'))
beforeAll(async () => {
  mkdirSync(join(telas, 'assets'))
  writeFileSync(join(telas, 'index.html'), '<!doctype html><html><head></head><body>jogo</body></html>')
  writeFileSync(join(telas, 'assets', 'a-123.js'), 'let a = 1')
  writeFileSync(join(telas, '.htaccess'), 'segredo')
  s = await montarServidor({ telas, contato: 'oi@exemplo.com"><b>' })
}, 60_000)
afterAll(async () => { await s.fechar(); rmSync(telas, { recursive: true }) })

describe('site', () => {
  it('entrega o jogo avisando que há contas, e sempre confere a página', async () => {
    const r = await s.pedir('/')
    expect(await r.text()).toContain('<meta name="contas" content="1">')
    expect(r.headers.get('cache-control')).toBe('no-cache')
    expect(r.headers.get('content-type')).toContain('text/html')
    expect(r.headers.get('content-security-policy')).toContain("frame-ancestors 'none'")
  })

  it('guarda por muito tempo os arquivos que mudam de nome, e não mostra os escondidos', async () => {
    expect((await s.pedir('/assets/a-123.js')).headers.get('cache-control')).toContain('immutable')
    for (const c of ['/.htaccess', '/nao-existe', '/api/nao-existe', '/..%2f..%2fpackage.json']) expect((await s.pedir(c)).status).toBeGreaterThanOrEqual(400)
    expect(await (await s.pedir('/api/nao-existe')).json()).toEqual({ erro: 'nada aqui' })
  })

  it('a página de privacidade não deixa passar código no contato', async () => {
    const t = await (await s.pedir('/privacidade')).text()
    expect(t).toContain('oi@exemplo.com')
    expect(t).not.toContain('"><b>')
  })

  it('responde se está de pé, e recusa pedido grande demais ou quebrado sem contar detalhes', async () => {
    expect(await (await s.pedir('/api/saude')).json()).toEqual({ ok: true })
    const { cookie } = await criarConta(s)
    const r = await s.pedir('/api/partida', { metodo: 'PUT', cookie, corpo: { x: 'a'.repeat(16 * 1024 * 1024) } })
    expect([r.status, await r.json()]).toEqual([413, { erro: 'tamanho' }])
    expect((await s.pedir('/api/auth/sign-in/email', { metodo: 'POST', corpo: { email: 'a'.repeat(100_000) } })).status).toBe(413)
  })
})
