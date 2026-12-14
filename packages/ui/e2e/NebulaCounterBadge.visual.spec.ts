import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaCounterBadge) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulacounterbadge-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulacounterbadge', `nebulacounterbadge-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulacounterbadge-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
