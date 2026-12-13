import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, openVariant, sizesOf } from './helpers'
import { densityShrinksSuite, densitySuite } from './suites'

densitySuite({ storyId: 'nebuladropdown', variants: ['reposo'] }, [{ selector: '.n-dropdown', count: 1 }])
densityShrinksSuite({ storyId: 'nebuladropdown', variants: ['reposo'] }, 'reposo', '.n-dropdown')

for (const combo of densityCombos()) {
  test(`@density nebuladropdown items del menu abierto de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, 'nebuladropdown', 'nebuladropdown-abierto')
    await applyCombo(page, combo)
    await root.locator('.n-dropdown').click()
    const items = page.getByRole('menuitem')
    await expect(items).toHaveCount(3)
    for (const size of await sizesOf(items)) expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
  })
}
