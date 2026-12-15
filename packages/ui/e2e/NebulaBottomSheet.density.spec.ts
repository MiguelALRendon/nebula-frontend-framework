import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openSheet } from './overlayOpeners'

const MOBILE = { width: 390, height: 844 }

for (const combo of densityCombos()) {
  test(`@density nebulabottomsheet asa y botones de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    await page.setViewportSize(MOBILE)
    const sheet = await openSheet(page, 'con-pie')
    await applyCombo(page, combo)
    const sizes = await sizesOf(sheet.locator('button, .sheet-handle'))
    expect(sizes).toHaveLength(4)
    for (const size of sizes) {
      expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
  })
}
