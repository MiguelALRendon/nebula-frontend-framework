import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { LINES, openLines, overflowOf } from './tablesSupport'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaEditableLineGrid) {
  test(`@browsers ${LINES}-${variant} se dibuja sin errores`, async ({ page }) => {
    const errors = collectErrors(page)
    await openLines(page, variant)
    expect(errors).toEqual([])
  })

  test(`@browsers ${LINES}-${variant} no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    const root = await openLines(page, variant)
    expect(await overflowOf(page)).toBeLessThanOrEqual(0)
    expect(await root.locator('.n-lg').evaluate((element) => element.getBoundingClientRect().right - window.innerWidth)).toBeLessThanOrEqual(0)
  })
}

test(`@browsers ${LINES} editar una cantidad actualiza subtotal y total`, async ({ page }) => {
  const root = await openLines(page, 'con-datos')
  await root.locator('[data-cell="0-2"]').click()
  const input = root.locator('[data-cell="0-2"] input')
  await expect(input).toBeFocused()
  await input.fill('10')
  await page.keyboard.press('Enter')
  await expect(root.locator('[data-cell="1-2"]')).toBeFocused()
  await expect(root.locator('[data-cell="0-4"]')).toContainText('25.00')
  await expect(root.locator('.foot')).toContainText('$3,105.00')
})

test(`@browsers ${LINES} navegar con flechas, entrar con Enter y salir con Escape revirtiendo`, async ({ page }) => {
  const root = await openLines(page, 'con-datos')
  await root.locator('[data-cell="0-0"]').focus()
  await page.keyboard.press('ArrowDown')
  await expect(root.locator('[data-cell="1-0"]')).toBeFocused()
  await page.keyboard.press('Enter')
  const input = root.locator('[data-cell="1-0"] input')
  await expect(input).toBeFocused()
  await input.fill('Otro')
  await page.keyboard.press('Escape')
  await expect(root.locator('[data-cell="1-0"]')).toBeFocused()
  await expect(root.locator('[data-cell="1-0"] input')).toHaveValue('Pintura blanca')
})

test(`@browsers ${LINES} agregar y quitar renglones mueve el foco y actualiza el total`, async ({ page }) => {
  const root = await openLines(page, 'con-datos')
  await root.getByRole('button', { name: 'Agregar renglón' }).click()
  await expect(root.locator('.item')).toHaveCount(4)
  await expect(root.locator('[data-cell="3-0"]')).toBeFocused()
  await root.getByRole('button', { name: 'Quitar el renglón 4' }).click()
  await expect(root.locator('.item')).toHaveCount(3)
  await expect(root.locator('[data-cell="2-5"]')).toBeFocused()
  for (let count = 3; count > 0; count -= 1) await root.getByRole('button', { name: 'Quitar el renglón 1' }).click()
  await expect(root.locator('.empty')).toBeVisible()
  await expect(root.getByRole('button', { name: 'Agregar renglón' })).toBeFocused()
})

test(`@browsers ${LINES} los datos con error muestran el mensaje junto a la celda`, async ({ page }) => {
  const root = await openLines(page, 'errores')
  await expect(root.locator('[data-cell="0-0"]')).toContainText('Este campo es obligatorio')
  await expect(root.locator('[data-cell="1-2"]')).toContainText('Debe ser mayor o igual a 0')
  await expect(root.locator('[data-cell="1-1"]')).toContainText('Elige una opción de la lista')
})

test(`@browsers ${LINES} datos extremos no se ejecutan ni muestran NaN`, async ({ page }) => {
  const root = await openLines(page, 'extremo')
  await expect(root.locator('img')).toHaveCount(0)
  await expect(root).not.toContainText(/NaN|Infinity/)
})
