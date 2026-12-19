import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openPalette, PALETTE } from './interactiveSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaCommandPalette) {
  for (const combo of buildMatrix()) {
    test(`@visual ${PALETTE}-${estado} ${combo.id}`, async ({ page }) => {
      await openPalette(page, estado)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`${PALETTE}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}

test(`@visual ${PALETTE}-resultado-activo con el resultado del teclado resaltado`, async ({ page }) => {
  await openPalette(page, 'abierta')
  await page.keyboard.press('ArrowDown')
  await expect(page).toHaveScreenshot(`${PALETTE}-activo.png`, { animations: 'disabled' })
})
