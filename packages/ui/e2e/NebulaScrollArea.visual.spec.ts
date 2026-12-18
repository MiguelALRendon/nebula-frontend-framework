import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaScrollArea) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulascrollarea-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulascrollarea', `nebulascrollarea-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulascrollarea-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
