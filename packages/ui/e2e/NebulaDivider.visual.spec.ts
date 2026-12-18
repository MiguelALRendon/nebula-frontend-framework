import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaDivider) {
  for (const combo of buildMatrix()) {
    test(`@visual nebuladivider-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebuladivider', `nebuladivider-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebuladivider-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
