import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaFunnelChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulafunnelchart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulafunnelchart', `nebulafunnelchart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulafunnelchart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
