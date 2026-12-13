import { expect, test } from '@playwright/test'
import { densityShrinksSuite, densitySuite } from './suites'
import { applyCombo, densityCombos, openVariant } from './helpers'

densitySuite({ storyId: 'nebularating', variants: ['parcial'] }, [
  { selector: '.rt-step', count: 5 },
  { selector: '.rt-clear', count: 1 },
])
densitySuite({ storyId: 'nebularating', variants: ['niveles'] }, [{ selector: '.rt-step', count: 3 }])
densityShrinksSuite({ storyId: 'nebularating', variants: ['parcial'] }, 'parcial', '.rt-step')

for (const combo of densityCombos()) {
  test(`@density nebularating el valor visible usa cifras tabulares en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, 'nebularating', 'nebularating-parcial')
    await applyCombo(page, combo)
    expect(await root.locator('.rt-value').evaluate((element) => getComputedStyle(element).fontVariantNumeric)).toContain('tabular-nums')
  })
}
