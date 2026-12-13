import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaAutosaveIndicator

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaautosaveindicator-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaautosaveindicator', `nebulaautosaveindicator-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaautosaveindicator-${estado}-${combo.id}.png`)
    })
  }
}
