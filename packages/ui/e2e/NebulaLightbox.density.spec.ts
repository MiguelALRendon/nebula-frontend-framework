import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openLightbox } from './overlayOpeners'

for (const combo of densityCombos()) {
  test(`@density nebulalightbox botones de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const viewer = await openLightbox(page, 'primera')
    await applyCombo(page, combo)
    const sizes = await sizesOf(viewer.locator('button'))
    expect(sizes).toHaveLength(3)
    for (const size of sizes) {
      expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
  })
}
