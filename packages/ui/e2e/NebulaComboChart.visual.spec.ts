import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaComboChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulacombochart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulacombochart', `nebulacombochart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulacombochart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
