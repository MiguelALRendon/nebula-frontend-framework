import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaDiffViewer) {
  for (const combo of buildMatrix()) {
    test(`@visual nebuladiffviewer-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebuladiffviewer', `nebuladiffviewer-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebuladiffviewer-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
