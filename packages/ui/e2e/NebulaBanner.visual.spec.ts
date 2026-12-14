import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaBanner) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulabanner-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulabanner', `nebulabanner-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulabanner-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
