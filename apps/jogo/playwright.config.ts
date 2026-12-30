import { defineConfig, devices } from '@playwright/test'

// Testa o jogo já gerado, igual ao que vai para o ar. Usa o Chrome instalado, sem baixar outro.
const PORTA = 4199
const chrome = { channel: 'chrome', launchOptions: { args: ['--enable-unsafe-swiftshader'] } }

export default defineConfig({
  testDir: './testes',
  timeout: 90_000,
  // Sem placa de vídeo, a página do GitHub demora a responder enquanto a luta roda.
  expect: { timeout: process.env.CI ? 20_000 : 5_000 },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 6,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { baseURL: `http://localhost:${PORTA}`, locale: 'pt-BR', actionTimeout: process.env.CI ? 40_000 : 10_000, trace: 'retain-on-failure',
    // O GitHub não tem placa de vídeo: menos animação evita que a luta fique lenta demais para o teste.
    contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'computador', use: { ...devices['Desktop Chrome'], ...chrome } },
    { name: 'celular', use: { ...devices['Pixel 7'], ...chrome } },
  ],
  webServer: { command: `npx vite preview --port ${PORTA} --strictPort`, port: PORTA, reuseExistingServer: false },
})
