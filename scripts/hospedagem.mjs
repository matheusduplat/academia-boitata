// Junta as regras do jogo ao servidor já gerado, em um arquivo só. Assim ele liga em qualquer Node, sem depender de TypeScript nem dos atalhos entre as pastas.
import { rolldown } from 'rolldown'

const pasta = new URL('../apps/servidor/dist/', import.meta.url)
const { fileURLToPath: caminho } = await import('node:url')
const junto = await rolldown({ input: caminho(new URL('main.js', pasta)), platform: 'node', external: (id) => !/^[./]|^[A-Za-z]:|^@boitata\//.test(id) })
await junto.write({ file: caminho(new URL('hospedagem.js', pasta)), format: 'esm', codeSplitting: false })
await junto.close()
console.log('Pronto: apps/servidor/dist/hospedagem.js')
