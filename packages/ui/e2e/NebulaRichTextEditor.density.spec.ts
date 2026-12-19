import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openLinkRow, openRich, RICH } from './editorSupport'

for (const combo of densityCombos()) {
  test(`@density ${RICH} botones de la barra y de la fila de enlace de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const root = await openRich(page, 'con-contenido')
    await applyCombo(page, combo)
    await openLinkRow(root)
    for (const target of [root.locator('.toolbar button'), root.locator('.link-row button')]) {
      const sizes = await sizesOf(target)
      expect(sizes.length).toBeGreaterThan(0)
      for (const size of sizes) {
        expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
        expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      }
    }
  })
}

test(`@density ${RICH} el modo compacto reduce la altura de los botones`, async ({ page }) => {
  const root = await openRich(page, 'con-contenido')
  const heights: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    await expect.poll(async () => (await sizesOf(root.locator('.toolbar button').first()))[0].height).toBeGreaterThan(0)
    heights[combo.density] = (await sizesOf(root.locator('.toolbar button').first()))[0].height
  }
  expect(heights.compact).toBeLessThan(heights.comfortable)
})
