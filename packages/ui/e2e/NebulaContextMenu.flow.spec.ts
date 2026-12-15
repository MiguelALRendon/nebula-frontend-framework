import { expect, test } from '@playwright/test'
import { openVariant, settled } from './helpers'

test('@flow nebulacontextmenu el clic derecho abre el menu en el cursor y ejecuta la accion', async ({ page }) => {
  const root = await openVariant(page, 'nebulacontextmenu', 'nebulacontextmenu-con-items')
  const zone = (await root.locator('.area').boundingBox())!
  const point = { x: Math.round(zone.x + 20), y: Math.round(zone.y + 20) }
  await page.mouse.click(point.x, point.y, { button: 'right' })
  const menu = page.getByRole('menu')
  await settled(menu)
  const box = (await menu.boundingBox())!
  expect([Math.round(box.x), Math.round(box.y)]).toEqual([point.x, point.y])
  await menu.getByRole('menuitem', { name: 'Editar' }).click()
  await expect(page.getByTestId('chosen')).toHaveText('editar')
})
