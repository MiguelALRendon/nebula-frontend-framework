import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { openPalette, overflowOf, PALETTE } from './interactiveSupport'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

const NARROW_WIDTH = 320

for (const variant of VARIANTS.NebulaCommandPalette) {
  test(`@browsers ${PALETTE}-${variant} abre sin errores y cabe en ${NARROW_WIDTH}px`, async ({ page }) => {
    const errors = collectErrors(page)
    await page.setViewportSize({ width: NARROW_WIDTH, height: 640 })
    const dialog = await openPalette(page, variant)
    const box = (await dialog.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(NARROW_WIDTH + 1)
    expect(await overflowOf(page)).toBeLessThanOrEqual(0)
    expect(await dialog.locator('.results').evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
    expect(errors).toEqual([])
  })
}

test(`@browsers ${PALETTE} Ctrl+K abre, escribir filtra y Enter elige y cierra`, async ({ page }) => {
  const root = await openVariant(page, 'nebulacommandpalette', 'nebulacommandpalette-cerrada')
  await root.getByRole('button', { name: 'Abrir' }).focus()
  await page.keyboard.press('Control+k')
  const dialog = page.getByRole('dialog', { name: 'Paleta de comandos' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('combobox')).toBeFocused()
  await dialog.getByRole('combobox').fill('INGRESOS')
  await expect(dialog.getByRole('option')).toHaveCount(1)
  await expect(dialog.getByRole('option')).toContainText('Ingresos mensuales')
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveCount(0)
})

test(`@browsers ${PALETTE} no encuentra registros de negocio ni módulos deshabilitados`, async ({ page }) => {
  const dialog = await openPalette(page, 'abierta')
  const field = dialog.getByRole('combobox')
  await field.fill('Archivo histórico')
  await expect(dialog.getByRole('option')).toHaveCount(0)
  await expect(dialog.locator('.empty')).toHaveText('Sin resultados')
  await field.fill('Acme Corporation')
  await expect(dialog.getByRole('option')).toHaveCount(0)
})

test(`@browsers ${PALETTE} las flechas recorren los resultados y el clic en el velo cierra`, async ({ page }) => {
  const dialog = await openPalette(page, 'abierta')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect(dialog.locator('[role="option"][aria-selected="true"]')).toContainText('Informes')
  await page.mouse.click(5, 5)
  await expect(dialog).toHaveCount(0)
})

test(`@browsers ${PALETTE} con miles de acciones el DOM queda acotado`, async ({ page }) => {
  const dialog = await openPalette(page, 'muchas')
  expect(await dialog.getByRole('option').count()).toBeLessThanOrEqual(50)
  await expect(dialog.locator('.empty')).toContainText('Mostrando 50 de')
})
