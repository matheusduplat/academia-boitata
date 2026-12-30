/** Junta o jogo pronto em um .zip para subir na hospedagem. */
import { execFileSync } from 'node:child_process'
import { cpSync, rmSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const raiz = fileURLToPath(new URL('..', import.meta.url))
const pasta = `${raiz}versao-de-teste`
const zip = `${pasta}.zip`
rmSync(pasta, { recursive: true, force: true })
rmSync(zip, { force: true })
cpSync(`${raiz}apps/jogo/dist`, pasta, { recursive: true })
// O tar do Windows, do macOS e do BSD escreve .zip; no Linux, use a pasta direto.
const tar = process.platform === 'win32' ? `${process.env.SystemRoot}\\System32\\tar.exe` : 'tar'
execFileSync(tar, ['-a', '-c', '-f', 'versao-de-teste.zip', '-C', 'versao-de-teste', '.'], { cwd: raiz })
console.log(`Pronto: ${zip}, ${(statSync(zip).size / 1024).toFixed(0)} KB`)
