import { expect, test } from '@playwright/test'
import { openVariant, settled } from './helpers'

const ID = 'nebulabreadcrumb'

test(`@flow ${ID} a 600px la ruta se colapsa y el menu navega a un intermedio`, async ({ page }) => {
  await page.setViewportSize({ width: 600, height: 700 })
  const root = await openVariant(page, ID, `${ID}-larga`)
  await expect(root.getByRole('link')).toHaveText(['Inicio'])
  await expect(root.locator('.bc-current')).toHaveText('Pedido 1042')
  const more = root.getByRole('button', { name: 'Mostrar ruta completa' })
  await more.click()
  await expect(page.getByRole('menuitem')).toHaveText(['Ventas', 'Pedidos', 'Clientes mayoristas'])
  await expect(page.getByRole('menuitem', { name: 'Pedidos' })).toBeDisabled()
  await more.click()
  await expect(page.getByRole('menu')).toHaveCount(0)
  await more.click()
  await page.getByRole('menuitem', { name: 'Ventas' }).click()
  await expect(root.getByTestId('events')).toHaveText('miga:Ventas')
})
