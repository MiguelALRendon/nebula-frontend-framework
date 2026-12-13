import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, openVariant, sizesOf } from './helpers'
import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebulasplitbutton', variants: ['reposo'] }, [
  { selector: '.sb-main', count: 1 },
  { selector: '.sb-more', count: 1 },
])
densityShrinksSuite({ storyId: 'nebulasplitbutton', variants: ['reposo'] }, 'reposo', '.sb-more')

for (const combo of densityCombos()) {
  test(`@density nebulasplitbutton items del menu abierto de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, 'nebulasplitbutton', 'nebulasplitbutton-abierto')
    await applyCombo(page, combo)
    await root.locator('.sb-more').click()
    const items = page.getByRole('menuitem')
    await expect(items).toHaveCount(3)
    for (const size of await sizesOf(items)) expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
  })
}
