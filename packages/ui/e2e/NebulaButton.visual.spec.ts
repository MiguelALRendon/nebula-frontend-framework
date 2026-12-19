import { expect, test } from '@playwright/test'
import { longestTransitionMs, openVariant, REDUCED_MS } from './helpers'
import { applyCombo, buildMatrix } from './matrix'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaButton

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulabutton-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulabutton', `nebulabutton-${estado}`)
      await applyCombo(page, combo)
      const longest = await longestTransitionMs(root.locator('.btn'))
      if (combo.motion === 'reduce') expect(longest).toBeLessThanOrEqual(REDUCED_MS)
      else expect(longest).toBeGreaterThan(REDUCED_MS)
      await expect(root).toHaveScreenshot(`nebulabutton-${estado}-${combo.id}.png`)
    })
  }
}
