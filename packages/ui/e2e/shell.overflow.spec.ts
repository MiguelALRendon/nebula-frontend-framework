import { expect, test, type Locator } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'carcasatextolargo'
const overflow = (locator: Locator) => locator.evaluate((element) => element.scrollWidth - element.clientWidth)

test('@flow la barra lateral parte encabezados y el aviso sin resultados', async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-barra`)
  const scroll = root.locator('.sb-scroll')
  expect(await overflow(scroll)).toBeLessThanOrEqual(0)
  await root.getByRole('searchbox').fill('z'.repeat(80))
  await expect(root.getByRole('status')).toContainText('Ningún módulo')
  expect(await overflow(scroll)).toBeLessThanOrEqual(0)
})

test('@flow la barra superior parte las migas largas a 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const root = await openVariant(page, ID, `${ID}-superior`)
  await expect(root.getByRole('link')).toHaveCount(1)
  expect(await overflow(root.locator('.n-topbar'))).toBeLessThanOrEqual(0)
  expect(await overflow(page.locator('html'))).toBeLessThanOrEqual(0)
})

test('@flow el menu de vidrio no se desborda con titulos largos', async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-menu`)
  await root.getByRole('button', { name: 'Abrir menú' }).click()
  const menu = page.getByRole('menu')
  await expect(menu).toBeVisible()
  expect(await overflow(menu)).toBeLessThanOrEqual(0)
})
