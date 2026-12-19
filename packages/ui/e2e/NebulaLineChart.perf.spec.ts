import { expect, test } from '@playwright/test'
import { measureFps } from './helpers'

const STEP_MS = 40

test('@fps nebulalinechart-ocho-series mantiene la fluidez al recorrer el cursor', async ({ page }) => {
  await page.goto('/__sandbox.html?storyId=nebulalinechart&variantId=nebulalinechart-ocho-series')
  const root = page.getByTestId('story-root')
  await expect(root).toBeVisible()
  const box = (await root.locator('svg.chart-svg').boundingBox())!
  await measureFps(page, 'nebulalinechart-ocho-series', async (step) => {
    await page.mouse.move(box.x + ((step * 37) % box.width), box.y + box.height / 2)
    await page.waitForTimeout(STEP_MS)
  })
})
