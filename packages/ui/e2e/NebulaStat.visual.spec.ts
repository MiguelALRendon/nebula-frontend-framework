import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaStat) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulastat-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulastat', `nebulastat-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulastat-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
