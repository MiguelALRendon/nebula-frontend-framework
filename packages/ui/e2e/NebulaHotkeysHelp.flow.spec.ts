import { expect, test } from '@playwright/test'
import { openHotkeys } from './overlayOpeners'

test('@flow nebulahotkeyshelp muestra los atajos registrados agrupados por ámbito', async ({ page }) => {
  const help = await openHotkeys(page, 'con-atajos')
  await expect(help.locator('dt').first().locator('[aria-hidden="true"]')).toHaveText(['Ctrl', '+', 'K'])
  await expect(help.locator('dt').nth(1).locator('[aria-hidden="true"]')).toHaveText(['Mayús', '+', 'Alt', '+', 'N'])
  await expect(help.getByRole('heading', { name: 'Pedidos' })).toBeVisible()
  await expect(help.getByText('Buscar registros')).toBeVisible()
})

test('@flow nebulahotkeyshelp sin atajos muestra el vacío', async ({ page }) => {
  const help = await openHotkeys(page, 'sin-atajos')
  await expect(help.getByText('No hay atajos de teclado')).toBeVisible()
  await expect(help.locator('dt')).toHaveCount(0)
})
