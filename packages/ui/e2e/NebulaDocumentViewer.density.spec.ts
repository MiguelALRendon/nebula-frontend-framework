import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openViewer, VIEWER } from './viewerSupport'

for (const combo of densityCombos()) {
  test(`@density ${VIEWER} botones de página de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const root = await openViewer(page, 'pagina-1')
    await applyCombo(page, combo)
    const sizes = await sizesOf(root.locator('.toolbar button'))
    expect(sizes).toHaveLength(2)
    for (const size of sizes) {
      expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
  })
}

test(`@density ${VIEWER} el modo compacto reduce la barra`, async ({ page }) => {
  const root = await openViewer(page, 'pagina-1')
  const heights: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    heights[combo.density] = (await sizesOf(root.locator('.toolbar')))[0].height
  }
  expect(heights.compact).toBeLessThan(heights.comfortable)
})
