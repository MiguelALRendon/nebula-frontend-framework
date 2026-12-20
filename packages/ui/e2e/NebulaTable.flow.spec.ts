import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulatable'

test(`@flow ${ID} ordena Importe y refleja aria-sort`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-basica`)
  const amounts = root.locator('tbody tr td:last-child')
  const header = root.locator('thead th', { hasText: 'Importe' })
  await header.getByRole('button').click()
  await expect(header).toHaveAttribute('aria-sort', 'ascending')
  await expect(amounts).toHaveText(['99.00', '540.25', '1,234.50'])
  await header.getByRole('button').click()
  await expect(header).toHaveAttribute('aria-sort', 'descending')
  await expect(amounts).toHaveText(['1,234.50', '540.25', '99.00'])
})

test(`@flow ${ID} marcar dos filas informa la seleccion`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-hover`)
  await root.getByRole('checkbox', { name: 'Seleccionar PED-001' }).click()
  await root.getByRole('checkbox', { name: 'Seleccionar PED-002' }).click()
  await expect(root.getByTestId('events')).toHaveText('update:selected:[1,2]')
  await expect(root.getByRole('checkbox', { name: 'Seleccionar todas' })).toHaveAttribute('aria-checked', 'mixed')
})

test(`@flow ${ID} la cabecera fija sigue visible al desplazar`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cabecera-fija`)
  const scroll = root.getByRole('region', { name: 'Pedidos' })
  const header = root.locator('thead th').first()
  const before = (await header.boundingBox())!
  await scroll.evaluate((element) => element.scrollTo(0, element.scrollHeight))
  await expect(root.locator('tbody tr').last()).toBeInViewport()
  await expect.poll(async () => Math.round((await header.boundingBox())!.y)).toBe(Math.round(before.y))
})

test(`@flow ${ID} a 390px muestra tarjetas y ordena desde el desplegable`, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const root = await openVariant(page, ID, `${ID}-movil`)
  await expect(root.locator('table')).toHaveCount(0)
  await expect(root.getByRole('list', { name: 'Pedidos' }).getByRole('listitem')).toHaveCount(3)
  await root.getByRole('button', { name: 'Ordenar por' }).click()
  await page.getByRole('option', { name: 'Importe' }).click()
  await expect(root.getByTestId('events')).toHaveText('update:sort:{"key":"importe","dir":"asc"}')
  await expect(root.locator('li.card').first()).toContainText('PED-002')
})

test(`@flow ${ID} retroceder con Shift+Tab no deja la fila enfocada bajo la cabecera fija`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cabecera-fija`)
  const header = root.locator('thead')
  await root.locator('tbody tr').last().focus()
  for (let step = 0; step < 39; step++) {
    await page.keyboard.press('Shift+Tab')
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const top = await page.evaluate(() => document.activeElement!.getBoundingClientRect().top)
    const bottom = await header.evaluate((element) => element.querySelector('th')!.getBoundingClientRect().bottom)
    expect(Math.round(top)).toBeGreaterThanOrEqual(Math.round(bottom) - 1)
  }
})
