import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaKbd) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulakbd-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulakbd', `nebulakbd-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulakbd-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
