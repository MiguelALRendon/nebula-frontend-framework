import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaActivityFeed) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaactivityfeed-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaactivityfeed', `nebulaactivityfeed-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulaactivityfeed-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
