import { defineConfig } from 'vitest/config'

// Com um PostgreSQL de verdade, os arquivos dividem o mesmo banco: um de cada vez.
export default defineConfig({ test: { include: ['testes/*.test.ts'], testTimeout: 30_000, fileParallelism: !process.env.BANCO_DE_TESTE } })
