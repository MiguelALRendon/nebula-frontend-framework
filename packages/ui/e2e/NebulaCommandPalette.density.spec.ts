import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openPalette, PALETTE } from './interactiveSupport'

for (const combo of densityCombos()) {
  test(`@density ${PALETTE} resultados y campo de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const dialog = await openPalette(page, 'abierta')
    await applyCombo(page, combo)
    for (const target of [dialog.getByRole('option'), dialog.getByRole('combobox')]) {
      const sizes = await sizesOf(target)
      expect(sizes.length).toBeGreaterThan(0)
      for (const size of sizes) expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    }
  })
}

test(`@density ${PALETTE} el modo compacto reduce la altura de los resultados`, async ({ page }) => {
  const dialog = await openPalette(page, 'abierta')
  const heights: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    heights[combo.density] = (await sizesOf(dialog.getByRole('option')))[0].height
  }
  expect(heights.compact).toBeLessThan(heights.comfortable)
})
