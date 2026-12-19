import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openScheduler, SCHEDULER } from './planningSupport'

for (const variant of ['semana', 'dia', 'solapados']) {
  for (const combo of densityCombos()) {
    test(`@density ${SCHEDULER}-${variant} bloques y controles de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
      const root = await openScheduler(page, variant)
      await applyCombo(page, combo)
      for (const target of [root.locator('button.block'), root.locator('.nav button'), root.locator('.toolbar [role="radio"]')]) {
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

test(`@density ${SCHEDULER} el modo compacto reduce la altura de la fila y del bloque`, async ({ page }) => {
  const root = await openScheduler(page, 'semana')
  const heights: Record<string, { row: number; block: number }> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    const row = (await sizesOf(root.locator('.row:not(.head)').first()))[0].height
    const block = (await sizesOf(root.locator('button.block').first()))[0].height
    heights[combo.density] = { row, block }
  }
  expect(heights.compact.row).toBeLessThan(heights.comfortable.row)
  expect(heights.compact.block).toBeLessThan(heights.comfortable.block)
})

test(`@density ${SCHEDULER} las cifras de las cabeceras y de los bloques usan números tabulares`, async ({ page }) => {
  const root = await openScheduler(page, 'dia')
  for (const target of [root.locator('.colhead').first(), root.locator('.period'), root.locator('button.block').first()]) {
    await expect(target).toHaveCSS('font-variant-numeric', /tabular-nums/)
  }
})
