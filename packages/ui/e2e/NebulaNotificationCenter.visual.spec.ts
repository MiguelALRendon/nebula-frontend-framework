import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaNotificationCenter) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulanotificationcenter-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulanotificationcenter', `nebulanotificationcenter-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulanotificationcenter-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
