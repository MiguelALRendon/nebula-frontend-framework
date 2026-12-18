import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaStackedBarChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulastackedbarchart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulastackedbarchart', `nebulastackedbarchart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulastackedbarchart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
