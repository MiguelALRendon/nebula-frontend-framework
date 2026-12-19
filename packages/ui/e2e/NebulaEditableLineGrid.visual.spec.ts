import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { LINES, openLines } from './tablesSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaEditableLineGrid.filter((variant) => variant !== 'muchas')) {
  for (const combo of buildMatrix()) {
    test(`@visual ${LINES}-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openLines(page, estado)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`${LINES}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}

test(`@visual ${LINES}-edicion hundimiento de la celda en edición`, async ({ page }) => {
  const root = await openLines(page, 'con-datos')
  await root.locator('[data-cell="0-0"]').click()
  await expect(root.locator('[data-cell="0-0"] input')).toBeFocused()
  await expect(root).toHaveScreenshot(`${LINES}-edicion.png`, { animations: 'disabled' })
})
