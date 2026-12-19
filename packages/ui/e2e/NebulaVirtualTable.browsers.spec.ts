import { expect, test } from '@playwright/test'
import { collectErrors } from './helpers'
import { openVirtual, overflowOf, VIRTUAL } from './tablesSupport'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaVirtualTable) {
  test(`@browsers ${VIRTUAL}-${variant} se dibuja sin errores`, async ({ page }) => {
    const errors = collectErrors(page)
    const root = await openVirtual(page, variant)
    if (variant === 'vacio') await expect(root.locator('.empty')).toBeVisible()
    else expect(await root.locator('.item').count()).toBeLessThanOrEqual(Math.ceil(360 / 24) + 10)
    expect(errors).toEqual([])
  })

  test(`@browsers ${VIRTUAL}-${variant} no desborda a 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    const root = await openVirtual(page, variant)
    expect(await overflowOf(page)).toBeLessThanOrEqual(0)
    expect(await root.locator('.n-vt').evaluate((element) => element.getBoundingClientRect().right - window.innerWidth)).toBeLessThanOrEqual(0)
  })
}

test(`@browsers ${VIRTUAL} a 320px se desplaza de lado y conserva la tabla sin tarjetas`, async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const root = await openVirtual(page, 'diez-mil')
  await expect(root.locator('[role="grid"]')).toBeVisible()
  await expect(root.locator('.card')).toHaveCount(0)
  const spill = await root.locator('.scroller').evaluate((element) => element.scrollWidth - element.clientWidth)
  expect(spill).toBeGreaterThan(0)
})

test(`@browsers ${VIRTUAL} con 10 000 filas el DOM queda acotado y la última fila es alcanzable`, async ({ page }) => {
  const root = await openVirtual(page, 'diez-mil')
  const bound = await root.locator('.item').count()
  const rowHeight = await root
    .locator('.item')
    .first()
    .evaluate((element) => element.getBoundingClientRect().height)
  expect(bound).toBeLessThanOrEqual(Math.ceil(360 / rowHeight) + 2 * 5 + 1)
  await root.locator('.scroller').evaluate((element) => (element.scrollTop = element.scrollHeight))
  await expect(root.locator('.item').last()).toContainText('10,000')
  expect(await root.locator('.item').count()).toBeLessThanOrEqual(bound)
  await expect(root.locator('.item').last()).toHaveAttribute('aria-rowindex', '10001')
})

test(`@browsers ${VIRTUAL} Ctrl+End y Ctrl+Home recorren las 10 000 filas con el teclado`, async ({ page }) => {
  const root = await openVirtual(page, 'diez-mil')
  await root.locator('[data-cell="0-0"]').focus()
  await page.keyboard.press('Control+End')
  const last = root.locator('[data-cell="10000-3"]')
  await expect(last).toBeFocused()
  await expect(last.locator('xpath=..')).toHaveAttribute('aria-rowindex', '10001')
  await page.keyboard.press('Control+Home')
  await expect(root.locator('[data-cell="0-0"]')).toBeFocused()
  await page.keyboard.press('PageDown')
  const row = await page.evaluate(() => Number(document.activeElement?.getAttribute('data-cell')?.split('-')[0]))
  expect(row).toBeGreaterThanOrEqual(5)
})

test(`@browsers ${VIRTUAL} desplazar con el ratón fuera de la fila enfocada pasa el foco al contenedor`, async ({ page }) => {
  const root = await openVirtual(page, 'diez-mil')
  await root.locator('[data-cell="2-1"]').focus()
  await root.locator('.scroller').evaluate((element) => (element.scrollTop = 20_000))
  await expect(root.locator('.scroller')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(root.locator('[data-cell="3-1"]')).toBeFocused()
})

test(`@browsers ${VIRTUAL} ordenar por encabezado invierte el orden y Enter activa la fila`, async ({ page }) => {
  const root = await openVirtual(page, 'diez-mil')
  await root.getByRole('button', { name: 'Importe' }).click()
  await root.getByRole('button', { name: 'Importe' }).click()
  await expect(root.getByRole('columnheader', { name: 'Importe' })).toHaveAttribute('aria-sort', 'descending')
  await root.locator('[data-cell="1-0"]').focus()
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('log')).not.toHaveText('')
})

test(`@browsers ${VIRTUAL} textos largos y marcado se recortan sin ensanchar la página`, async ({ page }) => {
  const root = await openVirtual(page, 'extremo')
  await expect(root.locator('img')).toHaveCount(0)
  const wide = await root
    .locator('.item [role="gridcell"]')
    .first()
    .evaluate((element) => element.scrollWidth <= element.clientWidth + 1 || getComputedStyle(element).overflow === 'hidden')
  expect(wide).toBe(true)
})
