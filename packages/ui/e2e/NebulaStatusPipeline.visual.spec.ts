import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaStatusPipeline) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulastatuspipeline-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulastatuspipeline', `nebulastatuspipeline-${estado}`)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`nebulastatuspipeline-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
