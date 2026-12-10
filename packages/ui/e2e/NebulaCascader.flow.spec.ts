import { expect, test } from '@playwright/test'
import { dialogFor, openVariant } from './helpers'

const ID = 'nebulacascader'

test(`@flow ${ID} Mexico, Jalisco y Guadalajara quedan en el disparador`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  await root.locator('button.cs-field').click()
  const dialog = await dialogFor(root.locator('button.cs-field'))
  await dialog.getByRole('treeitem', { name: 'México' }).click()
  await dialog.getByRole('treeitem', { name: 'Jalisco' }).click()
  await dialog.getByRole('treeitem', { name: 'Guadalajara' }).click()
  await expect(root.locator('.cs-value')).toHaveText('México / Jalisco / Guadalajara')
  await expect(root.getByTestId('event-log')).toContainText('update:mx/jal/gdl')
})

test(`@flow ${ID} al cambiar a Canada la columna de ciudades se vacia`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-ruta`)
  await root.locator('button.cs-field').click()
  const dialog = await dialogFor(root.locator('button.cs-field'))
  await expect(dialog.getByRole('tree')).toHaveCount(3)
  await dialog.getByRole('treeitem', { name: 'Canadá' }).click()
  await expect(dialog.getByRole('tree')).toHaveCount(2)
  await expect(dialog.getByRole('treeitem', { name: 'Guadalajara' })).toHaveCount(0)
})

test(`@flow ${ID} solo con teclado derecha, abajo y Enter`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(root.locator('.cs-value')).toHaveText('Canadá / Ontario / Ottawa')
})
