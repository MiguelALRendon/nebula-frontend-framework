import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulatree'

test(`@flow ${ID} expande con el puntero y muestra los hijos`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-colapsado`)
  await root.getByRole('treeitem', { name: 'Activo' }).locator('.tree-toggle').click()
  await expect(root.getByRole('treeitem', { name: 'Activo circulante' })).toBeVisible()
  await expect(root.locator('[aria-selected="true"]')).toHaveCount(0)
})

test(`@flow ${ID} la carga diferida muestra el indicador y luego los hijos`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-diferida`)
  const parent = root.getByRole('treeitem').first()
  await parent.locator('.tree-toggle').click()
  await expect(parent).toHaveAttribute('aria-busy', 'true')
  await expect(root.getByRole('treeitem', { name: 'Ventas' })).toBeVisible()
})

test(`@flow ${ID} el error de carga se muestra y un segundo intento recarga`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-error`)
  const parent = root.getByRole('treeitem').first()
  await parent.locator('.tree-toggle').click()
  await expect(parent.locator('.tree-error')).toBeVisible()
  await expect(parent).toHaveAttribute('aria-expanded', 'false')
  await parent.locator('.tree-toggle').click()
  await expect(root.getByRole('treeitem', { name: 'Ventas' })).toBeVisible()
})
