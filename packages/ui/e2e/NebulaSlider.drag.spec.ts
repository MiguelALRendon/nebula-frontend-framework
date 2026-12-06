import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulaslider'

for (const [nombre, target] of [
  ['debajo de la pista', { dx: 400, dy: 300 }],
  ['encima de la ventana', { dx: 400, dy: -30 }],
  ['a la izquierda de la pista', { dx: -400, dy: 200 }],
] as const) {
  test(`@drag ${ID} soltar ${nombre} termina el arrastre y no se queda pegado`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    const thumb = root.locator('[role=slider]')
    const box = (await thumb.boundingBox())!
    const startX = box.x + box.width / 2
    const startY = box.y + box.height / 2
    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX + target.dx, Math.max(-30, startY + target.dy), { steps: 6 })
    await page.mouse.up()
    const released = await thumb.getAttribute('aria-valuenow')
    await page.mouse.move(startX + 20, startY, { steps: 4 })
    await page.mouse.move(startX + 60, startY, { steps: 4 })
    await expect(thumb).toHaveAttribute('aria-valuenow', released!)
  })
}

test(`@drag ${ID} arrastrar fuera de la pista sin soltar recorta al extremo y sigue el puntero al volver`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const thumb = root.locator('[role=slider]')
  const box = (await thumb.boundingBox())!
  const startX = box.x + box.width / 2
  const startY = box.y + box.height / 2
  await page.mouse.move(startX, startY)
  await page.mouse.down()
  await page.mouse.move(startX + 600, startY + 250, { steps: 6 })
  await expect(thumb).toHaveAttribute('aria-valuenow', '100')
  await page.mouse.move(startX, startY + 250, { steps: 6 })
  expect(Number(await thumb.getAttribute('aria-valuenow'))).toBeLessThan(100)
  await page.mouse.up()
})
