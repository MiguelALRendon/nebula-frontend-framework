import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, settled } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaLightbox) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulalightbox-${estado} ${combo.id}`, async ({ page }) => {
      await openVariant(page, 'nebulalightbox', `nebulalightbox-${estado}`)
      await applyCombo(page, combo)
      if (estado !== 'cerrado') await settled(page.getByRole('dialog'))
      await expect(page).toHaveScreenshot(`nebulalightbox-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
