import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

test(`@flow nebulapageheader a 600px las acciones bajan del titulo`, async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 700 })
  const root = await openVariant(page, 'nebulapageheader', 'nebulapageheader-default')
  const title = (await root.locator('.ph-heading').boundingBox())!
  const actions = (await root.locator('.ph-actions').boundingBox())!
  expect(actions.y).toBeGreaterThanOrEqual(title.y + title.height)
})

test(`@flow nebulapageheader una etiqueta de estado larga cabe a 320px`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const root = await openVariant(page, 'nebulapageheader', 'nebulapageheader-default')
  const badge = root.locator('.badge')
  await badge.evaluate((element) => (element.lastElementChild!.textContent = 'Pendiente de conciliacion bancaria y revision fiscal'))
  const box = (await badge.boundingBox())!
  const text = (await badge.locator('span').last().boundingBox())!
  expect(box.x + box.width).toBeLessThanOrEqual(320)
  expect(text.y).toBeGreaterThanOrEqual(box.y)
  expect(text.y + text.height).toBeLessThanOrEqual(box.y + box.height)
})
