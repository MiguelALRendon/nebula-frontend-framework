import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  workers: process.env.CI ? 2 : 4,
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: { baseURL: 'http://localhost:5199' },
  webServer: {
    command: 'npx vite --port 5199 --strictPort --bypass-lock',
    env: { NEBULA_E2E: '1' },
    url: 'http://localhost:5199',
    reuseExistingServer: false,
    timeout: 120000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', timeout: 60_000, expect: { timeout: 10_000 }, use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', timeout: 60_000, expect: { timeout: 10_000 }, use: { ...devices['Desktop Safari'] } },
  ],
})
