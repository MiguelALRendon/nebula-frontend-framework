import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openHotkeys } from './overlayOpeners'

for (const combo of densityCombos()) {
  test(`@density nebulahotkeyshelp cerrar de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const help = await openHotkeys(page, 'con-atajos')
    await applyCombo(page, combo)
    const sizes = await sizesOf(help.locator('button'))
    expect(sizes).toHaveLength(1)
    expect(sizes[0].width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    expect(sizes[0].height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
  })
}
