import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaHorizontalBarChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulahorizontalbarchart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulahorizontalbarchart', `nebulahorizontalbarchart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulahorizontalbarchart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
