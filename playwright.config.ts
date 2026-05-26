import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  // Diretório onde ficam os testes
  testDir: './tests',

  // Roda todos os testes em paralelo
  fullyParallel: true,

  // Falha o build no CI se deixar test.only acidentalmente
  forbidOnly: !!process.env.CI,

  // Número de tentativas em caso de falha (útil no CI)
  retries: process.env.CI ? 2 : 0,

  // Reporters: HTML (relatório visual) + lista no terminal
  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    // URL base — usada quando chamamos page.goto('/')
    baseURL: 'http://localhost:5173',

    // Captura trace na primeira nova tentativa (útil para debug)
    trace: 'on-first-retry',

    // Screenshot apenas em caso de falha
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],

  // Inicia o servidor de desenvolvimento automaticamente antes dos testes
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
})
