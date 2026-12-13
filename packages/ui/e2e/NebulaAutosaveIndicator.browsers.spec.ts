import { expect, test } from '@playwright/test'
import { browsersSuite } from './suites'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaautosaveindicator', variants: ['saving', 'saved', 'error', 'interactivo'] }, '.n-autosave')

test('@browsers nebulaautosaveindicator cambia de estado sin red y reintenta por teclado', async ({ page }) => {
  expect(VARIANTS.NebulaAutosaveIndicator).toContain('interactivo')
  const root = await openVariant(page, 'nebulaautosaveindicator', 'nebulaautosaveindicator-interactivo')
  await page.waitForLoadState('networkidle')
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  for (const state of ['saving', 'saved', 'error']) {
    await root.getByRole('button', { name: state }).click()
    await expect(root.locator('.as-state .n-icon')).toBeVisible()
    await expect(root.locator('.as-label')).toBeVisible()
  }
  await root.getByRole('button', { name: 'Reintentar' }).focus()
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('event-log').locator('li')).toHaveText(['retry'])
  expect(requests).toEqual([])
})
