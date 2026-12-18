import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaWaterfallChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulawaterfallchart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulawaterfallchart', `nebulawaterfallchart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulawaterfallchart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
