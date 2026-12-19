import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { BOARD, openBoard } from './interactiveSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaWidgetBoard) {
  for (const combo of buildMatrix()) {
    test(`@visual ${BOARD}-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openBoard(page, estado)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`${BOARD}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}

test(`@visual ${BOARD}-arrastre widget levantado durante el arrastre`, async ({ page }) => {
  const root = await openBoard(page, 'edicion')
  const grip = root.locator('[data-widget="gastos"] .grip')
  const box = (await grip.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + 120, box.y + 90, { steps: 4 })
  await expect(root).toHaveScreenshot(`${BOARD}-arrastre.png`, { animations: 'disabled' })
  await page.mouse.up()
})
