import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaResult) {
  for (const combo of buildMatrix()) {
    test(`@visual nebularesult-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebularesult', `nebularesult-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebularesult-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
