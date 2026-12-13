import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, openVariant, sizesOf } from './helpers'
import { densityShrinksSuite, densitySuite } from './suites'

const ID = 'nebulaappcontainer'

densitySuite({ storyId: ID, variants: ['default'] }, [
  { selector: '.n-sidebar .sb-item', count: 3 },
  { selector: '.n-tabs .tab', count: 1 },
])
densityShrinksSuite({ storyId: ID, variants: ['default'] }, 'default', '.sb-item')

for (const combo of densityCombos()) {
  test(`@density ${ID} panel movil con objetivos de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 })
    const root = await openVariant(page, ID, `${ID}-panel`)
    await applyCombo(page, combo)
    await root.getByRole('button', { name: 'Abrir navegación' }).click()
    await page.locator('.drawer-panel').evaluate((element) => Promise.allSettled(element.getAnimations().map((animation) => animation.finished)))
    const sizes = await sizesOf(page.locator('.drawer-panel button'))
    expect(sizes.length).toBeGreaterThanOrEqual(4)
    for (const size of sizes) {
      expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
  })
}
