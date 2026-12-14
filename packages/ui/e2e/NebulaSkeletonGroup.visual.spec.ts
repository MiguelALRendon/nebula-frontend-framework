import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaSkeletonGroup) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaskeletongroup-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaskeletongroup', `nebulaskeletongroup-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaskeletongroup-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
