import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, settled } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaDialog) {
  for (const combo of buildMatrix()) {
    test(`@visual nebuladialog-${estado} ${combo.id}`, async ({ page }) => {
      await openVariant(page, 'nebuladialog', `nebuladialog-${estado}`)
      await applyCombo(page, combo)
      if (estado !== 'cerrado') await settled(page.getByRole('dialog'))
      await expect(page).toHaveScreenshot(`nebuladialog-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
