import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebularangeslider'

for (const [nombre, target] of [
  ['debajo de la pista', { dx: 400, dy: 300 }],
  ['encima de la ventana', { dx: -400, dy: -30 }],
] as const) {
  test(`@drag ${ID} soltar ${nombre} termina el arrastre de la perilla maxima`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    const high = root.locator('[role=slider]').nth(1)
    const box = (await high.boundingBox())!
    const startX = box.x + box.width / 2
    const startY = box.y + box.height / 2
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX + target.dx, Math.max(-30, startY + target.dy), { steps: 6 })
    await page.mouse.up()
    const released = await high.getAttribute('aria-valuenow')
    const low = await root.locator('[role=slider]').nth(0).getAttribute('aria-valuenow')
    await page.mouse.move(startX - 40, startY, { steps: 4 })
    await page.mouse.move(startX + 20, startY, { steps: 4 })
    await expect(high).toHaveAttribute('aria-valuenow', released!)
    await expect(root.locator('[role=slider]').nth(0)).toHaveAttribute('aria-valuenow', low!)
  })
}
