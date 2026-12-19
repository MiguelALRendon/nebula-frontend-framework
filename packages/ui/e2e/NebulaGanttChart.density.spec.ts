import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { bars, GANTT, openGantt, selectBar } from './ganttSupport'

for (const variant of ['con-datos', 'mes']) {
  for (const combo of densityCombos()) {
    test(`@density ${GANTT}-${variant} barras, asas y controles de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
      const root = await openGantt(page, variant)
      await applyCombo(page, combo)
      await selectBar(root, 1)
      const targets = [bars(root), root.locator('.link-handle'), root.locator('.toolbar button'), root.locator('.panel button')]
      for (const target of targets) {
        const sizes = await sizesOf(target)
        expect(sizes.length).toBeGreaterThan(0)
        for (const size of sizes) {
          expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
          expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
        }
      }
    })
  }
}

test(`@density ${GANTT} el modo compacto reduce la altura de las barras y la fila`, async ({ page }) => {
  const root = await openGantt(page, 'con-datos')
  const heights: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    await expect.poll(async () => (await sizesOf(root.locator('.bar-wrapper .bar').first()))[0].height).toBeGreaterThan(0)
    heights[combo.density] = (await sizesOf(root.locator('.bar-wrapper .bar').first()))[0].height
  }
  expect(heights.compact).toBeLessThan(heights.comfortable)
})
