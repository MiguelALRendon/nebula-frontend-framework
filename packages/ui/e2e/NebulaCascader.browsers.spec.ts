import { expect, test } from '@playwright/test'
import { browsersSuite, mobileOpenSuite } from './suites'
import { dialogFor, openVariant } from './helpers'
import { expectDialogClean } from './a11y-checks'

const closed = ['cerrado', 'hover', 'presionado', 'foco', 'con-ruta', 'error', 'deshabilitado']
browsersSuite({ storyId: 'nebulacascader', variants: closed }, '.cs')
mobileOpenSuite({ storyId: 'nebulacascader', variants: ['abierto', 'abierto-ruta'], fieldSelector: 'button.cs-field' })

test('@browsers nebulacascader en 390 px el panel ocupa la ventana y muestra un nivel con regreso', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const root = await openVariant(page, 'nebulacascader', 'nebulacascader-abierto')
  await root.locator('button.cs-field').click()
  const dialog = await dialogFor(root.locator('button.cs-field'))
  const box = (await dialog.boundingBox())!
  expect(box.x).toBe(0)
  expect(box.y).toBe(0)
  expect(box.width).toBe(390)
  expect(box.height).toBe(844)
  await dialog.getByRole('treeitem', { name: 'México' }).click()
  await expect(dialog.getByRole('tree')).toHaveCount(1)
  await expect(dialog.getByRole('tree')).toHaveAttribute('aria-label', 'Nivel 2')
  await dialog.getByRole('button', { name: 'Volver' }).click()
  await expect(dialog.getByRole('tree')).toHaveAttribute('aria-label', 'Nivel 1')
})

for (const caso of [
  { variant: 'abierto', path: [] },
  { variant: 'abierto', path: ['México'] },
  { variant: 'abierto', path: ['México', 'Jalisco'] },
  { variant: 'vacio', path: [] },
]) {
  test(`@browsers nebulacascader en 390 px se cierra tocando Cerrar (${caso.variant}, nivel ${caso.path.length + 1})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const root = await openVariant(page, 'nebulacascader', `nebulacascader-${caso.variant}`)
    const field = root.locator('button.cs-field')
    await field.click()
    const dialog = await dialogFor(field)
    for (const label of caso.path) await dialog.getByRole('treeitem', { name: label }).click()
    const close = dialog.getByRole('button', { name: 'Cerrar' })
    await expect(close).toBeVisible()
    const box = (await close.boundingBox())!
    expect(box.width).toBeGreaterThanOrEqual(24)
    expect(box.height).toBeGreaterThanOrEqual(24)
    expect(box.x + box.width).toBeLessThanOrEqual(390)
    await expectDialogClean(page, dialog)
    await close.click()
    await expect(dialog).toHaveCount(0)
    await expect(field).toBeFocused()
    await expect(root.getByTestId('event-log')).not.toContainText('update:')
  })
}
