import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

for (const abrir of ['clic', 'teclado'] as const) {
  test(`@flow @a11y glassmenu abierto con ${abrir} recibe el foco, se recorre con flechas y Escape lo devuelve`, async ({ page }) => {
    const root = await openVariant(page, 'menu-contextual', 'menu-contextual-basico')
    const opener = root.getByRole('button', { name: 'Abrir menú' })
    if (abrir === 'clic') await opener.click()
    else {
      await opener.focus()
      await page.keyboard.press('Enter')
    }
    const menu = page.getByRole('menu', { name: 'Acciones' })
    await expect(menu).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect(menu.locator('.mi.act')).toHaveText('Duplicar')
    await page.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)
  })
}

test('@flow glassmenu Enter ejecuta la opción activa', async ({ page }) => {
  const root = await openVariant(page, 'menu-contextual', 'menu-contextual-basico')
  await root.getByRole('button', { name: 'Abrir menú' }).click()
  await expect(page.getByRole('menu')).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('event-log')).toHaveText('editar')
  await expect(root.getByRole('button', { name: 'Abrir menú' })).toBeFocused()
})
