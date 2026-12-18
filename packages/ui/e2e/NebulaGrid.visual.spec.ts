import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaGrid) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulagrid-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulagrid', `nebulagrid-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulagrid-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
