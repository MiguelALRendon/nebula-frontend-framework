import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaStack) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulastack-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulastack', `nebulastack-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulastack-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
