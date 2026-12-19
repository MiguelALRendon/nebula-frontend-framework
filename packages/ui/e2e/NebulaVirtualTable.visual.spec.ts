import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVirtual, VIRTUAL } from './tablesSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaVirtualTable.filter((variant) => variant !== 'muchas')) {
  for (const combo of buildMatrix()) {
    test(`@visual ${VIRTUAL}-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVirtual(page, estado)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`${VIRTUAL}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
