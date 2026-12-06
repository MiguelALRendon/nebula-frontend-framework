import { defineConfig, devices } from '@playwright/test'

const inCI = Boolean(process.env.CI)
const screenshotsDir = inCI ? '__screenshots__' : '.local-screenshots'

export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.spec.ts',
  workers: 4,
  fullyParallel: true,
  forbidOnly: inCI,
  updateSnapshots: 'none',
  snapshotPathTemplate: `{testDir}/${screenshotsDir}/{projectName}/{testFilePath}/{arg}{ext}`,
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.001 } },
  use: { baseURL: 'http://localhost:6006' },
  webServer: {
    command: 'npx histoire build && npx histoire preview --port 6006',
    url: 'http://localhost:6006',
    reuseExistingServer: false,
    timeout: 180000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
})
