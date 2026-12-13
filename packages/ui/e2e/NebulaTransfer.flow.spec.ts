import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulatransfer'

test(`@flow ${ID} mueve dos a asignados y el contador cambia`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await root.getByRole('option', { name: 'Administración' }).click()
  await root.getByRole('option', { name: 'Ventas' }).click()
  await root.getByRole('button', { name: 'Mover selección a Asignados' }).click()
  await expect(root.getByTestId('events')).toHaveText('admin,ventas')
  await expect(root.locator('.count')).toHaveText(['3 de 5', '2 de 5'])
})

test(`@flow ${ID} arrastra el asa del primero por debajo del segundo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-basica`)
  const assigned = root.locator('.side.assigned .n-list-row')
  await assigned.nth(0).locator('.grip').hover()
  await page.mouse.down()
  const target = (await assigned.nth(1).boundingBox())!
  await page.mouse.move(target.x + 20, target.y + target.height / 2, { steps: 4 })
  await page.mouse.up()
  await expect(root.getByTestId('events')).toHaveText('compras,ventas')
})

test(`@flow ${ID} un titulo sin espacios no desborda`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-basica`)
  const overflow = await root.locator('.side.available').evaluate((side) => {
    side.querySelector('.title')!.textContent = 'x'.repeat(200)
    return side.scrollWidth - side.clientWidth
  })
  expect(overflow).toBeLessThanOrEqual(0)
})
