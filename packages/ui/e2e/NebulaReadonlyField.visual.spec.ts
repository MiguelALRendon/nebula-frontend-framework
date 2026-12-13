import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaReadonlyField

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulareadonlyfield-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulareadonlyfield', `nebulareadonlyfield-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulareadonlyfield-${estado}-${combo.id}.png`)
    })
  }
}
