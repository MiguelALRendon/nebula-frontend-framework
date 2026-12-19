import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { openPivot, overflowOf, PIVOT } from './tablesSupport'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaPivotTable) {
  test(`@browsers ${PIVOT}-${variant} se dibuja sin errores`, async ({ page }) => {
    const errors = collectErrors(page)
    await openPivot(page, variant)
    expect(errors).toEqual([])
  })

  test(`@browsers ${PIVOT}-${variant} no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openPivot(page, variant)
    expect(await overflowOf(page)).toBeLessThanOrEqual(0)
  })
}

test(`@browsers ${PIVOT} cambiar la operación recalcula la tabla`, async ({ page }) => {
  const root = await openPivot(page, 'suma')
  const first = await root.locator('tbody tr').first().innerText()
  await root.getByRole('button', { name: /Operación/ }).click()
  await page.getByRole('option', { name: 'Conteo' }).click()
  await expect(root.locator('tbody tr').first()).not.toHaveText(first)
  await expect(root.locator('tbody td.n-num').first()).toHaveText(/^\d+$/)
})

test(`@browsers ${PIVOT} varios campos de columna se aplanan en una cabecera`, async ({ page }) => {
  const root = await openPivot(page, 'varias-columnas')
  await expect(root.locator('thead th').filter({ hasText: '2026 / Enero' })).toHaveCount(1)
})

test(`@browsers ${PIVOT} en móvil usa tarjetas con totales`, async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  const root = await openPivot(page, 'suma')
  await expect(root.locator('.card.totals')).toBeVisible()
})

test(`@browsers ${PIVOT} datos extremos no muestran NaN ni Infinity`, async ({ page }) => {
  const root = await openPivot(page, 'extremo')
  await expect(root).not.toContainText(/NaN|Infinity/)
  await expect(root.locator('b')).toHaveCount(0)
})
