import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaFormActions

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaformactions-${estado} ${combo.id}`, async ({ page }) => {
      await openVariant(page, 'nebulaformactions', `nebulaformactions-${estado}`)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`nebulaformactions-${estado}-${combo.id}.png`)
    })
  }
}
