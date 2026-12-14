import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaAlert) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaalert-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaalert', `nebulaalert-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaalert-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
