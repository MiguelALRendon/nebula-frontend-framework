import { expect, test } from '@playwright/test'
import { openVariant, dialogFor } from './helpers'

const ID = 'nebulatimepicker'

test(`@layer ${ID} con el selector al pie de la ventana abre hacia arriba`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-al-pie`)
  await root.locator('.tp-input').click()
  await page.keyboard.press('ArrowDown')
  const dialog = (await dialogFor(root.locator('.tp-input')))
  await expect(dialog).toBeVisible()
  const field = (await root.locator('.tp-field').boundingBox())!
  const box = (await dialog.boundingBox())!
  expect(box.y + box.height).toBeLessThanOrEqual(field.y)
  expect(box.y).toBeGreaterThanOrEqual(0)
})

test(`@layer ${ID} con espacio abajo abre hacia abajo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  await root.locator('.tp-input').click()
  await page.keyboard.press('ArrowDown')
  const dialog = (await dialogFor(root.locator('.tp-input')))
  await expect(dialog).toBeVisible()
  const field = (await root.locator('.tp-field').boundingBox())!
  const box = (await dialog.boundingBox())!
  expect(box.y).toBeGreaterThanOrEqual(field.y + field.height)
})

test(`@layer ${ID} la superficie queda por encima del contenido con el token de capa`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  await root.locator('.tp-input').click()
  await page.keyboard.press('ArrowDown')
  const dialog = (await dialogFor(root.locator('.tp-input')))
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate((element) => getComputedStyle(element).zIndex)).toBe('1200')
  expect(await dialog.evaluate((element) => getComputedStyle(element).position)).toBe('fixed')
})
