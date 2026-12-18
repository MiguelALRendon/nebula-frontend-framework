import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaPrintView) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaprintview-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaprintview', `nebulaprintview-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaprintview-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
