import { expect, test } from '@playwright/test'
import { densityShrinksSuite, densitySuite } from './suites'
import { applyCombo, densityCombos, openVariant } from './helpers'

const spec = { storyId: 'nebulaautosaveindicator', variants: ['error'] }

densitySuite(spec, [{ selector: '.as-retry', count: 1 }])
densityShrinksSuite(spec, 'error', '.n-autosave')

for (const combo of densityCombos()) {
  test(`@density nebulaautosaveindicator la hora usa cifras tabulares en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, 'nebulaautosaveindicator', 'nebulaautosaveindicator-saved')
    await applyCombo(page, combo)
    await expect(root.locator('.as-time')).toHaveCSS('font-variant-numeric', 'tabular-nums')
  })
}
