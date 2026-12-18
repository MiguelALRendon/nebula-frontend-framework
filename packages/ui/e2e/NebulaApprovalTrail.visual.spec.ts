import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaApprovalTrail) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaapprovaltrail-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaapprovaltrail', `nebulaapprovaltrail-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaapprovaltrail-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
