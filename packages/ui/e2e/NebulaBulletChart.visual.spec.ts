import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaBulletChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulabulletchart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulabulletchart', `nebulabulletchart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulabulletchart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
