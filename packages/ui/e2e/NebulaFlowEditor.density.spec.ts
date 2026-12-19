import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { FLOW, focusNode, nodes, openFlow } from './editorSupport'

for (const combo of densityCombos()) {
  test(`@density ${FLOW} nodos, asas y controles de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const root = await openFlow(page, 'con-nodos')
    await applyCombo(page, combo)
    const target = await focusNode(root, 1)
    await target.press('Enter')
    await expect(root.locator('.panel')).toBeVisible()
    const targets = [nodes(root), root.locator('.vue-flow__handle'), root.locator('.toolbar button'), root.locator('.panel button')]
    for (const group of targets) {
      const sizes = await sizesOf(group)
      expect(sizes.length).toBeGreaterThan(0)
      for (const size of sizes) {
        expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
        expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      }
    }
  })
}

test(`@density ${FLOW} el modo compacto reduce la altura del lienzo`, async ({ page }) => {
  const root = await openFlow(page, 'con-nodos')
  const heights: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    await expect.poll(async () => (await sizesOf(root.locator('.canvas')))[0].height).toBeGreaterThan(0)
    heights[combo.density] = (await sizesOf(root.locator('.canvas')))[0].height
  }
  expect(heights.compact).toBeLessThan(heights.comfortable)
})
