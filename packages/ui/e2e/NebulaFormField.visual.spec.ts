import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaFormField

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaformfield-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaformfield', `nebulaformfield-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaformfield-${estado}-${combo.id}.png`)
    })
  }
}
