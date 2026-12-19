import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { BOARD, openBoard } from './interactiveSupport'

for (const combo of densityCombos()) {
  test(`@density ${BOARD} controles de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const root = await openBoard(page, 'edicion')
    await applyCombo(page, combo)
    for (const target of [root.locator('.bar .btn'), root.locator('.tools .btn'), root.locator('.grip'), root.locator('.resize')]) {
      const sizes = await sizesOf(target)
      expect(sizes.length).toBeGreaterThan(0)
      for (const size of sizes) {
        expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
        expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      }
    }
  })
}

test(`@density ${BOARD} el modo compacto reduce la altura de una fila de la rejilla`, async ({ page }) => {
  const root = await openBoard(page, 'lectura')
  const heights: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    heights[combo.density] = (await sizesOf(root.locator('[data-widget="agenda"]')))[0].height
  }
  expect(heights.compact).toBeLessThan(heights.comfortable)
})
