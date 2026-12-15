import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, settled } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaHotkeysHelp) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulahotkeyshelp-${estado} ${combo.id}`, async ({ page }) => {
      await openVariant(page, 'nebulahotkeyshelp', `nebulahotkeyshelp-${estado}`)
      await applyCombo(page, combo)
      if (estado !== 'cerrado') await settled(page.getByRole('dialog'))
      await expect(page).toHaveScreenshot(`nebulahotkeyshelp-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
