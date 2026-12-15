import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, settled } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaDrawer) {
  for (const combo of buildMatrix()) {
    test(`@visual nebuladrawer-${estado} ${combo.id}`, async ({ page }) => {
      await openVariant(page, 'nebuladrawer', `nebuladrawer-${estado}`)
      await applyCombo(page, combo)
      if (estado !== 'cerrado') await settled(page.getByRole('dialog'))
      await expect(page).toHaveScreenshot(`nebuladrawer-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
