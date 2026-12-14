import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openServiceDialog } from './dialogSuites'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaConfirm) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaconfirm-${estado} ${combo.id}`, async ({ page }) => {
      await openServiceDialog(page, 'nebulaconfirm', estado)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`nebulaconfirm-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
