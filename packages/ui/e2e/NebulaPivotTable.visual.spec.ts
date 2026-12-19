import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openPivot, PIVOT } from './tablesSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaPivotTable) {
  for (const combo of buildMatrix()) {
    test(`@visual ${PIVOT}-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openPivot(page, estado)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`${PIVOT}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
