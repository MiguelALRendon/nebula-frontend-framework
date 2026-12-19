import { expect, test } from '@playwright/test'
import { measureFps } from './helpers'

test('@fps nebulabutton-reposo mantiene la fluidez durante hover, presionado y cambio de tema', async ({ page }) => {
  await page.goto('/__sandbox.html?storyId=nebulabutton&variantId=nebulabutton-reposo')
  const root = page.getByTestId('story-root')
  await expect(root).toBeVisible()
  const button = root.locator('.btn').first()
  const box = await button.boundingBox()
  expect(box).not.toBeNull()
  const x = box!.x + box!.width / 2
  const y = box!.y + box!.height / 2

  await measureFps(page, 'nebulabutton-reposo', async (step) => {
    await page.mouse.move(x, y)
    if (step % 2 === 0) await page.mouse.down()
    else await page.mouse.up()
    await page.evaluate((index) => {
      document.documentElement.dataset.theme = index % 4 < 2 ? 'dark' : 'light'
    }, step)
    await page.waitForTimeout(60)
  })
  await page.mouse.up()
})
