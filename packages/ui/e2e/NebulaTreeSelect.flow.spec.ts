import { expect, test } from '@playwright/test'
import { openVariant, settled } from './helpers'

const ID = 'nebulatreeselect'

test(`@flow ${ID} elige Caja con el puntero y el campo la muestra`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  const field = root.getByRole('combobox', { name: 'Cuenta' })
  await field.click()
  await page.getByRole('treeitem', { name: 'Activo', exact: true }).locator('.tree-toggle').click()
  await page.getByRole('treeitem', { name: 'Caja' }).click()
  await expect(page.getByRole('tree')).toHaveCount(0)
  await expect(field).toContainText('Caja')
  await root.getByRole('button', { name: 'Limpiar selección' }).click()
  await expect(field).toContainText('Sin selección')
  await expect(field).toBeFocused()
})

for (const size of [
  { name: 'un contenedor de 400px abre una ventana', variant: 'contenedor', viewport: { width: 1280, height: 720 }, full: false },
  { name: 'a 360px abre a pantalla completa', variant: 'cerrado', viewport: { width: 360, height: 740 }, full: true },
]) {
  test(`@flow ${ID} ${size.name} y Escape devuelve el foco`, async ({ page }) => {
    await page.setViewportSize(size.viewport)
    const root = await openVariant(page, ID, `${ID}-${size.variant}`)
    const field = root.getByRole('combobox', { name: 'Cuenta' })
    await field.click()
    const dialog = page.getByRole('dialog', { name: 'Cuenta' })
    await expect(dialog.getByRole('tree')).toBeVisible()
    await settled(dialog)
    const box = (await dialog.boundingBox())!
    expect(box.width === size.viewport.width && box.height === size.viewport.height).toBe(size.full)
    await expect(page.getByRole('treeitem', { name: 'Activo', exact: true })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(field).toBeFocused()
  })
}
