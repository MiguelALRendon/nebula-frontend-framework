import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openDrawer } from './overlayOpeners'

for (const combo of densityCombos()) {
  test(`@density nebuladrawer botones de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const drawer = await openDrawer(page, 'con-pie')
    await applyCombo(page, combo)
    const sizes = await sizesOf(drawer.locator('button'))
    expect(sizes).toHaveLength(3)
    for (const size of sizes) {
      expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
  })
}

test('@density nebuladrawer el modo compacto reduce la altura del pie', async ({ page }) => {
  const drawer = await openDrawer(page, 'con-pie')
  const heights: number[] = []
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    heights.push(await drawer.locator('.drawer-foot').evaluate((element) => (element as HTMLElement).offsetHeight))
  }
  expect(heights[1]).toBeLessThan(heights[0])
})
