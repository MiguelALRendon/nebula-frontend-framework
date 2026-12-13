import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaDescriptionList) {
  for (const combo of buildMatrix()) {
    test(`@visual nebuladescriptionlist-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebuladescriptionlist', `nebuladescriptionlist-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebuladescriptionlist-${estado}-${combo.id}.png`)
    })
  }
}
