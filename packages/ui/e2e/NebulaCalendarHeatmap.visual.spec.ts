import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaCalendarHeatmap) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulacalendarheatmap-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulacalendarheatmap', `nebulacalendarheatmap-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulacalendarheatmap-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
