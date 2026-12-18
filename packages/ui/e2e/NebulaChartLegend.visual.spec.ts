import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaChartLegend) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulachartlegend-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulachartlegend', `nebulachartlegend-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulachartlegend-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
