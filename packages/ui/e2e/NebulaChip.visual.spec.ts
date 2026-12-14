import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaChip) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulachip-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulachip', `nebulachip-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulachip-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
