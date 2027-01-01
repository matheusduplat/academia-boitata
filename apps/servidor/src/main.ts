import 'reflect-metadata'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { lerConfig } from './comum/config.ts'
import { criarCorreio } from './comum/email.ts'
import { criarServidor } from './criar.ts'

const daqui = (c: string) => fileURLToPath(new URL(c, import.meta.url))
if (existsSync(daqui('../.env'))) process.loadEnvFile(daqui('../.env'))
// Na memória, o banco some ao desligar: é o que os testes de tela usam.
// Na hospedagem, o jogo vai na mesma pasta do servidor.
const telas = [daqui('./jogo'), daqui('../../jogo/dist')].find((p) => existsSync(p))
const config = { ...lerConfig(process.env), telas, pastaDoBanco: process.env.BANCO_NA_MEMORIA ? undefined : daqui('../dados') }
if (config.producao) process.env.NODE_ENV ??= 'production'
const enviar = criarCorreio(config)
const app = await criarServidor(config, enviar)
await app.listen(config.porta)
console.log(`Academia Boitatá em ${config.endereco}`)
if (!enviar) console.warn('Sem e-mail configurado: ninguém consegue confirmar o e-mail nem trocar a senha esquecida.')
