import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openContextMenu } from './overlayOpeners'

for (const combo of densityCombos()) {
  test(`@density nebulacontextmenu elementos de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const menu = await openContextMenu(page)
    await applyCombo(page, combo)
    const sizes = await sizesOf(menu.getByRole('menuitem'))
    expect(sizes).toHaveLength(3)
    for (const size of sizes) {
      expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
  })
}
