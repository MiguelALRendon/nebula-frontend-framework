import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaProgressRing) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaprogressring-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaprogressring', `nebulaprogressring-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaprogressring-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
