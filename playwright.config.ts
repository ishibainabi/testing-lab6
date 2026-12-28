
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  // Запрет случайного использования test.only в CI
  forbidOnly: !!process.env.CI,

  // Последовательное выполнение тестов
  fullyParallel: false,
  workers: 1,
  retries: 0,

  // Отчёты о выполнении тестов
  reporter: [
    ['list'],
    ['html', {
      open: 'never',
      outputFolder: 'playwright-report',
    }],
    ['junit', {
      outputFile: 'junit.xml',
    }],
  ],

  // Общие настройки браузера
  use: {
    baseURL: 'https://testing.mtuci.tech',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // Используем Chromium
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
