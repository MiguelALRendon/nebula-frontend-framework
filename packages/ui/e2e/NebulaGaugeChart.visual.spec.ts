import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaGaugeChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulagaugechart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulagaugechart', `nebulagaugechart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulagaugechart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
