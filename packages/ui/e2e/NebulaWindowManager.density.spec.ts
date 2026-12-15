import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openWindows } from './overlayOpeners'

for (const combo of densityCombos()) {
  test(`@density nebulawindowmanager barra, cerrar y asa de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    await openWindows(page, 'una')
    await applyCombo(page, combo)
    const sizes = await sizesOf(page.locator('.win-move, .win-close, .win-resize'))
    expect(sizes).toHaveLength(3)
    for (const size of sizes) {
      expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
  })
}
