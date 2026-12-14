import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaTag) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatag-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatag', `nebulatag-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulatag-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
