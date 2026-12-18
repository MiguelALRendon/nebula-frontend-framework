import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaCommentThread) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulacommentthread-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulacommentthread', `nebulacommentthread-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulacommentthread-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
