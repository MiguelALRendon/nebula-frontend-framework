import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { openContextMenu } from './overlayOpeners'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaContextMenu) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulacontextmenu-${estado} ${combo.id}`, async ({ page }) => {
      if (estado === 'con-items') await openContextMenu(page)
      else await openVariant(page, 'nebulacontextmenu', `nebulacontextmenu-${estado}`)
      await applyCombo(page, combo)
      await expect(page).toHaveScreenshot(`nebulacontextmenu-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
