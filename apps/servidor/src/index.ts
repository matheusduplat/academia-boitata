import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { serve } from '@hono/node-server'
import { criarApp } from './app.ts'
import { abrirBanco, atualizarBanco } from './banco.ts'
import { lerConfig } from './config.ts'
import { atualizarContas, criarContas } from './contas.ts'
import { criarCorreio } from './email.ts'

const daqui = (c: string) => fileURLToPath(new URL(c, import.meta.url))
if (existsSync(daqui('../.env'))) process.loadEnvFile(daqui('../.env'))
const config = { ...lerConfig(process.env), telas: daqui('../../jogo/dist') }

// Na memória, cada partida some ao desligar: é o que os testes usam.
const db = await abrirBanco(config.banco, process.env.BANCO_NA_MEMORIA ? undefined : daqui('../dados'))
const enviar = criarCorreio(config)
await atualizarContas(config, db)
await atualizarBanco(db)
const app = criarApp(config, db, criarContas(config, db, enviar), !!enviar)
const servidor = serve({ fetch: app.fetch, port: config.porta }, () => console.log(`Academia Boitatá em ${config.endereco}`))
if (!enviar) console.warn('Sem e-mail configurado: ninguém consegue confirmar o e-mail nem trocar a senha esquecida.')

const parar = () => { servidor.close(() => { void db.destroy().then(() => process.exit(0)) }) }
process.on('SIGTERM', parar)
process.on('SIGINT', parar)
