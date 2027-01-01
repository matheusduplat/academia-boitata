import { defineConfig, devices } from '@playwright/test'

// Testa o jogo já gerado, igual ao que vai para o ar. Usa o Chrome instalado, sem baixar outro.
const PORTA = 4199
/** O servidor de verdade, com contas e um banco que só existe durante os testes. */
const PORTA_CONTAS = 4198
/** O GitHub não tem placa de vídeo. SEM_VIDEO=1 repete isso aqui, para achar antes o que só falharia lá. */
const LENTO = !!process.env.CI || !!process.env.SEM_VIDEO
const chrome = { channel: 'chrome', launchOptions: { args: ['--enable-unsafe-swiftshader', ...(process.env.SEM_VIDEO ? ['--disable-gpu', '--use-angle=swiftshader'] : [])] } }

export default defineConfig({
  testDir: './testes',
  timeout: LENTO ? 240_000 : 90_000,
  // Sem placa de vídeo, a página demora a responder enquanto a luta roda.
  expect: { timeout: LENTO ? 20_000 : 5_000 },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 6,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://localhost:${PORTA}`, locale: 'pt-BR', actionTimeout: LENTO ? 40_000 : 10_000, trace: 'retain-on-failure',
    // O GitHub não tem placa de vídeo: menos animação evita que a luta fique lenta demais para o teste.
    contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'contas', testMatch: 'contas.spec.ts', use: { ...devices['Desktop Chrome'], ...chrome, baseURL: `http://localhost:${PORTA_CONTAS}` } },
    { name: 'computador', testIgnore: 'contas.spec.ts', use: { ...devices['Desktop Chrome'], ...chrome } },
    { name: 'celular', testIgnore: 'contas.spec.ts', use: { ...devices['Pixel 7'], ...chrome, ...(LENTO && { deviceScaleFactor: 1 }) } },
  ],
  webServer: [
    { command: `npx vite preview --port ${PORTA} --strictPort`, port: PORTA, reuseExistingServer: false },
    { command: 'npm run build -w @boitata/servidor --prefix ../.. && node ../servidor/dist/main.js', url: `http://localhost:${PORTA_CONTAS}/api/saude`, reuseExistingServer: false, env: { PORT: String(PORTA_CONTAS), BANCO_NA_MEMORIA: '1', INTERMEDIARIOS: '1' } },
  ],
})
