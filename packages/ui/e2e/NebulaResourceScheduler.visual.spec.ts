import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openScheduler, SCHEDULER } from './planningSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaResourceScheduler.filter((variant) => variant !== 'muchas')) {
  for (const combo of buildMatrix()) {
    test(`@visual ${SCHEDULER}-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openScheduler(page, estado)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`${SCHEDULER}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
