import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaLineChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulalinechart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulalinechart', `nebulalinechart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulalinechart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
