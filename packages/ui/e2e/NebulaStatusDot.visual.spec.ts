import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaStatusDot) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulastatusdot-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulastatusdot', `nebulastatusdot-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulastatusdot-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
