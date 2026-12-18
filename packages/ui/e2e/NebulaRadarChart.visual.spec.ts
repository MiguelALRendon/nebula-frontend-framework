import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaRadarChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebularadarchart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebularadarchart', `nebularadarchart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebularadarchart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
