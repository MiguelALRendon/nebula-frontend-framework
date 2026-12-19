import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openOrg, ORG } from './planningSupport'

for (const variant of ['tres-niveles', 'colapsado', 'varias-raices']) {
  for (const combo of densityCombos()) {
    test(`@density ${ORG}-${variant} nodos y botones de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
      const root = await openOrg(page, variant)
      await applyCombo(page, combo)
      for (const target of [root.locator('[role="treeitem"]'), root.locator('.toggle')]) {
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

test(`@density ${ORG} el modo compacto reduce la altura del nodo`, async ({ page }) => {
  const root = await openOrg(page, 'tres-niveles')
  const heights: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    heights[combo.density] = (await sizesOf(root.locator('[role="treeitem"]').first()))[0].height
  }
  expect(heights.compact).toBeLessThan(heights.comfortable)
})
