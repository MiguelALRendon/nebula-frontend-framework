import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaHeatmapChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaheatmapchart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaheatmapchart', `nebulaheatmapchart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaheatmapchart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
