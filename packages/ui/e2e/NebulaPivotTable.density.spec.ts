import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, sizesOf } from './helpers'
import { openPivot, PIVOT } from './tablesSupport'

test(`@density ${PIVOT} el modo compacto reduce la altura de la fila`, async ({ page }) => {
  const root = await openPivot(page, 'suma')
  const heights: Record<string, number> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    heights[combo.density] = (await sizesOf(root.locator('tbody tr').first()))[0].height
  }
  expect(heights.compact).toBeLessThan(heights.comfortable)
})

test(`@density ${PIVOT} cifras tabulares a la derecha en celdas y totales`, async ({ page }) => {
  const root = await openPivot(page, 'suma')
  for (const target of [root.locator('tbody td.n-num').first(), root.locator('tfoot td.n-num').first()]) {
    await expect(target).toHaveCSS('font-variant-numeric', /tabular-nums/)
    await expect(target).toHaveCSS('text-align', 'right')
  }
})
