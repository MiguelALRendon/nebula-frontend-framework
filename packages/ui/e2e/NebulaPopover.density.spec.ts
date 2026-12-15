import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openPopover } from './overlayOpeners'

for (const combo of densityCombos()) {
  test(`@density nebulapopover boton de cerrar de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const popover = await openPopover(page, 'abierto')
    await applyCombo(page, combo)
    const [size] = await sizesOf(popover.locator('.popover-close'))
    expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
  })
}
