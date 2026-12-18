import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaTreemapChart) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatreemapchart-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatreemapchart', `nebulatreemapchart-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulatreemapchart-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
