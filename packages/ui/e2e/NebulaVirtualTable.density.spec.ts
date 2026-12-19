import { expect, test } from '@playwright/test'
import { applyCombo, densityCombos, MIN_TOUCH_PX, sizesOf } from './helpers'
import { openVirtual, VIRTUAL } from './tablesSupport'

for (const variant of ['diez-mil', 'ordenada']) {
  for (const combo of densityCombos()) {
    test(`@density ${VIRTUAL}-${variant} botones de orden de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
      const root = await openVirtual(page, variant)
      await applyCombo(page, combo)
      const sizes = await sizesOf(root.locator('.sort'))
      expect(sizes.length).toBeGreaterThan(0)
      for (const size of sizes) {
        expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
        expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      }
    })
  }
}

test(`@density ${VIRTUAL} el modo compacto reduce la altura de la fila y pinta más filas`, async ({ page }) => {
  const root = await openVirtual(page, 'diez-mil')
  const measured: Record<string, { row: number; count: number }> = {}
  for (const combo of densityCombos()) {
    await applyCombo(page, combo)
    await expect.poll(async () => (await sizesOf(root.locator('.item').first()))[0].height).toBeGreaterThan(0)
    measured[combo.density] = { row: (await sizesOf(root.locator('.item').first()))[0].height, count: await root.locator('.item').count() }
  }
  expect(measured.compact.row).toBeLessThan(measured.comfortable.row)
  expect(measured.compact.count).toBeGreaterThanOrEqual(measured.comfortable.count)
})

test(`@density ${VIRTUAL} las cifras usan números tabulares a la derecha`, async ({ page }) => {
  const root = await openVirtual(page, 'diez-mil')
  const amount = root.locator('.item [role="gridcell"]').nth(3)
  await expect(amount).toHaveCSS('font-variant-numeric', /tabular-nums/)
  await expect(amount).toHaveCSS('text-align', 'right')
})
