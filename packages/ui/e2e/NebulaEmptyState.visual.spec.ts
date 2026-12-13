import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaEmptyState) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaemptystate-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaemptystate', `nebulaemptystate-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaemptystate-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
