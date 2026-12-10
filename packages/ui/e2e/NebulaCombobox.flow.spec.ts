import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulacombobox'

test(`@flow ${ID} escribir ma muestra cargando y luego la lista que entrega la busqueda`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-flujo`)
  await root.locator('.cb-input').click()
  await page.keyboard.type('ma')
  await expect(page.locator('.cb-status.is-info')).toContainText('Cargando')
  await expect(root.getByTestId('event-log')).toContainText('search:ma')
  await expect(page.locator('.cb-option').filter({ hasText: 'Madrid' })).toBeVisible()
  await expect(page.locator('.cb-status.is-info')).toHaveCount(0)
  await expect(page.locator('.cb-option').filter({ hasText: 'Berlín' })).toHaveCount(0)
})

test(`@flow ${ID} elegir una opcion actualiza el valor visible y el registro`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-flujo`)
  await root.locator('.cb-input').click()
  await page.keyboard.type('ma')
  await page.locator('.cb-option').filter({ hasText: 'Marsella' }).click()
  await expect(root.locator('.cb-input')).toHaveValue('Marsella')
  await expect(root.getByTestId('event-log')).toContainText('update:mar')
})

test(`@flow ${ID} un texto sin coincidencia ofrece crear y el registro muestra create`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-flujo`)
  await root.locator('.cb-input').click()
  await page.keyboard.type('zzz')
  await expect(page.locator('.cb-create')).toContainText('Crear «zzz»')
  await page.locator('.cb-create').click()
  await expect(root.getByTestId('event-log')).toContainText('create:zzz')
  await expect(root.getByTestId('event-log')).not.toContainText('update:')
})

test(`@flow ${ID} solo con teclado se completa el flujo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-flujo`)
  await page.keyboard.press('Tab')
  await page.keyboard.type('ma')
  await expect(page.locator('.cb-option').filter({ hasText: 'Madrid' })).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(root.locator('.cb-input')).toHaveValue('Madrid')
  await page.keyboard.press('Escape')
  await expect(root.locator('.cb-input')).toBeFocused()
})

test(`@flow ${ID} una primera pagina que no llena la lista pide las siguientes sin teclado ni scroll`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-paginado`)
  await root.locator('.cb-input').click()
  await expect(page.locator('.cb-option')).toHaveCount(6)
})
