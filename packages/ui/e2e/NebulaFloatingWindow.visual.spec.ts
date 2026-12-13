import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, settled } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaFloatingWindow) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulafloatingwindow-${estado} ${combo.id}`, async ({ page }) => {
      await openVariant(page, 'nebulafloatingwindow', `nebulafloatingwindow-${estado}`)
      await applyCombo(page, combo)
      if (estado !== 'cerrado') await settled(page.getByRole('dialog'))
      await expect(page).toHaveScreenshot(`nebulafloatingwindow-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
