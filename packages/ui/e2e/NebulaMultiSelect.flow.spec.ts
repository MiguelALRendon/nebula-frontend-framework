import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulamultiselect'

test(`@flow ${ID} filtrar ma, elegir dos y quitar una`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await root.locator('.ms-input').click()
  await page.keyboard.type('ma')
  await expect(page.locator('.ms-option')).toHaveCount(3)
  await page.locator('.ms-option', { hasText: 'María López' }).click()
  await page.keyboard.type('ma')
  await page.locator('.ms-option', { hasText: 'Mateo Díaz' }).click()
  await expect(root.locator('.tag-chip-text')).toHaveText(['María López', 'Mateo Díaz'])
  await root.getByRole('button', { name: 'Quitar María López' }).click()
  await expect(root.locator('.tag-chip-text')).toHaveText(['Mateo Díaz'])
  await expect(root.getByTestId('event-log')).toContainText('update:mar,mat')
})

test(`@flow ${ID} solo con teclado`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await page.keyboard.press('Tab')
  await page.keyboard.type('sof')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Escape')
  await expect(root.locator('.tag-chip-text')).toHaveText(['Sofía Martín'])
  await page.keyboard.press('Backspace')
  await expect(root.locator('.tag-chip')).toHaveCount(0)
})

test(`@flow ${ID} en una ventana de 200 px la lista deja ver una opción completa`, async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 200 })
  const root = await openVariant(page, ID, `${ID}-con-etiquetas`)
  await root.locator('.ms-input').focus()
  await page.keyboard.press('ArrowDown')
  const list = page.locator('.ms-pop [role=listbox]')
  await expect(list).toBeVisible()
  const box = (await list.boundingBox())!
  const option = (await page.locator('.ms-option').first().boundingBox())!
  expect(box.height).toBeGreaterThanOrEqual(option.height)
  expect(box.y).toBeGreaterThanOrEqual(0)
  expect(box.y + box.height).toBeLessThanOrEqual(200)
  const field = (await root.locator('.ms-field').boundingBox())!
  const pop = (await page.locator('.ms-pop').boundingBox())!
  expect(pop.y).toBeGreaterThanOrEqual(field.y + field.height - 0.5)
})

test(`@flow ${ID} elegir y quitar se anuncian en la region viva`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await root.locator('.ms-input').click()
  await page.locator('.ms-option', { hasText: 'Mateo Díaz' }).click()
  await expect(root.locator('.ms-live')).toHaveText('Agregado: Mateo Díaz')
  await root.getByRole('button', { name: 'Quitar Mateo Díaz' }).click()
  await expect(root.locator('.ms-live')).toHaveText('Quitado: Mateo Díaz')
})
