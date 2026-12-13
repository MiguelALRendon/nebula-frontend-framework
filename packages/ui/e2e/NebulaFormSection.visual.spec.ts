import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaFormSection

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaformsection-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaformsection', `nebulaformsection-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaformsection-${estado}-${combo.id}.png`)
    })
  }
}
