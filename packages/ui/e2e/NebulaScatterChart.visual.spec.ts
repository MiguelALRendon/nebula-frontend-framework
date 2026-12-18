import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaScatterChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulascatterchart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulascatterchart', `nebulascatterchart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulascatterchart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
