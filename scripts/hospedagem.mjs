// Junta tudo o que vai para o ar na pasta `dist`: o servidor em um arquivo só, com as bibliotecas dentro, e o jogo ao lado. Ela liga sozinha, sem node_modules.
import { cpSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { rolldown } from 'rolldown'

const daqui = (c) => fileURLToPath(new URL(c, import.meta.url))
const servidor = createRequire(daqui('../apps/servidor/package.json'))
const existe = (id) => { try { servidor.resolve(id); return true } catch (e) { return e.code !== 'MODULE_NOT_FOUND' } }

const OPCIONAIS = /^(@nestjs\/|class-|pg-native|@fastify\/|cloudflare:)/

rmSync(daqui('../dist'), { recursive: true, force: true })
const junto = await rolldown({
  input: daqui('../apps/servidor/dist/main.js'), platform: 'node',
  // Ficam de fora o banco de desenvolvimento e as peças opcionais que não usamos: as bibliotecas só as procuram se alguém pedir.
  external: (id) => id.startsWith('@electric-sql/') || (OPCIONAIS.test(id) && !existe(id)),
  onLog(nivel, log, seguir) { if (log.code !== 'EVAL') seguir(nivel, log) },
})
await junto.write({ file: daqui('../dist/servidor.mjs'), format: 'esm', codeSplitting: false })
await junto.close()
// A Hostinger abre a entrada com require(), que não aceita o await do servidor. Por isso ela só chama o arquivo de verdade.
// Lá, sem configuração, é melhor não ligar do que ligar com o banco e o segredo de desenvolvimento.
writeFileSync(daqui('../dist/main.js'), `process.env.NODE_ENV ??= 'production'
import('./servidor.mjs').catch((e) => { console.error(e); process.exit(1) })
`)
cpSync(daqui('../apps/jogo/dist'), daqui('../dist/jogo'), { recursive: true })
writeFileSync(daqui('../dist/package.json'), '{ "private": true }\n')
console.log('Pronto: a pasta dist')
