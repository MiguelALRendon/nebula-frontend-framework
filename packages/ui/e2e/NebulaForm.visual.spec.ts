import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaForm

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaform-${estado} ${combo.id}`, async ({ page }) => {
      await openVariant(page, 'nebulaform', `nebulaform-${estado}`)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`nebulaform-${estado}-${combo.id}.png`)
    })
  }
}
