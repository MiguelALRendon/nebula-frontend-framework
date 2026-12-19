import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { LINES, openLines } from './tablesSupport'

for (const variant of ['con-datos', 'errores']) {
  for (const combo of densityCombos()) {
    test(`@density ${LINES}-${variant} controles de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
      const root = await openLines(page, variant)
      await applyCombo(page, combo)
      for (const target of [root.locator('.actions .btn'), root.locator('.bar .btn'), root.locator('[role="gridcell"][data-cell]')]) {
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

test(`@density ${LINES} el modo compacto reduce la altura del renglón`, async ({ page }) => {
  const root = await openLines(page, 'con-datos')
  const heights: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    heights[combo.density] = (await sizesOf(root.locator('.item').first()))[0].height
  }
  expect(heights.compact).toBeLessThan(heights.comfortable)
})

test(`@density ${LINES} subtotal y total usan cifras tabulares a la derecha`, async ({ page }) => {
  const root = await openLines(page, 'con-datos')
  for (const target of [root.locator('.item [data-cell$="-4"]').first(), root.locator('.foot .n-num').last()]) {
    await expect(target).toHaveCSS('font-variant-numeric', /tabular-nums/)
    await expect(target).toHaveCSS('text-align', 'right')
  }
})
