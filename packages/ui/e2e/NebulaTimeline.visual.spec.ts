import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaTimeline) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatimeline-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatimeline', `nebulatimeline-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulatimeline-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
