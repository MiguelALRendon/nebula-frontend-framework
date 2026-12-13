import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulasortablelist'

test(`@flow ${ID} arrastra la fila 1 por debajo de la 3`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await root.locator('.handle').first().hover()
  await page.mouse.down()
  const target = (await root.locator('.sort-row').nth(2).boundingBox())!
  await page.mouse.move(target.x + 20, target.y + target.height / 2, { steps: 6 })
  await page.mouse.up()
  await expect(root.getByTestId('events')).toHaveText('2,3,1')
})

test(`@flow ${ID} un contenedor angosto amplia en una ventana y Escape cancela antes de cerrar`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-ampliado`)
  const expand = root.getByRole('button', { name: 'Reordenar lista' })
  await expand.click()
  const dialog = page.getByRole('dialog', { name: 'Pasos del flujo' })
  const handle = dialog.locator('.handle').first()
  await handle.focus()
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  await expect(root.getByTestId('events')).toHaveText('1,2,3')
  await dialog.getByRole('button', { name: 'Mover abajo: Capturar la solicitud' }).click()
  await expect(root.getByTestId('events')).toHaveText('2,1,3')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(expand).toBeFocused()
})

test(`@flow ${ID} mover por teclado conserva lo tomado y pulsar fuera cancela`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const taken = root.locator('.sort-row[data-taken]')
  await root.locator('.handle').first().focus()
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect(taken).toHaveCount(1)
  await page.keyboard.press('Space')
  await expect(root.getByTestId('events')).toHaveText('2,3,1')
  await page.keyboard.press('Space')
  await page.keyboard.press('ArrowUp')
  await root.locator('.announcement').click()
  await expect(taken).toHaveCount(0)
  await expect(root.locator('.sort-row').last()).toHaveAttribute('data-id', '1')
  await expect(root.getByTestId('events')).toHaveText('2,3,1')
})
