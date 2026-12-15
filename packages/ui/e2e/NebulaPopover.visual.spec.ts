import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openPopover } from './overlayOpeners'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaPopover) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulapopover-${estado} ${combo.id}`, async ({ page }) => {
      await openPopover(page, estado)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`nebulapopover-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
