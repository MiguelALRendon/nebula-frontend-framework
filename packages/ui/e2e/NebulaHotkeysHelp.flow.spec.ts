import { expect, test } from '@playwright/test'
import { openHotkeys } from './overlayOpeners'

test('@flow nebulahotkeyshelp muestra los atajos registrados agrupados por ámbito', async ({ page }) => {
  const help = await openHotkeys(page, 'con-atajos')
  await expect(help.locator('dt').first()).toHaveText('CtrlK')
  await expect(help.locator('dt').nth(1)).toHaveText('MayúsAltN')
  await expect(help.getByRole('heading', { name: 'Pedidos' })).toBeVisible()
  await expect(help.getByText('Buscar registros')).toBeVisible()
})

test('@flow nebulahotkeyshelp sin atajos muestra el vacío', async ({ page }) => {
  const help = await openHotkeys(page, 'sin-atajos')
  await expect(help.getByText('No hay atajos de teclado')).toBeVisible()
  await expect(help.locator('dt')).toHaveCount(0)
})
