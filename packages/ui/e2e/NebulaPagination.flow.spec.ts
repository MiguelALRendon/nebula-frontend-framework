import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulapagination'

test(`@flow ${ID} Siguiente marca la pagina 2 y 12 por pagina vuelve a la 1`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-salto`)
  await root.getByRole('button', { name: 'Página siguiente' }).click()
  await expect(root.getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page')
  await root.getByRole('button', { name: 'Filas por página' }).click()
  await page.getByRole('option', { name: '12 por página' }).click()
  await expect(root.getByTestId('events')).toHaveText('update:pageSize:12 update:page:1')
  await expect(root.locator('.summary')).toHaveText('1–12 de 30')
})

test(`@flow ${ID} con 4 filas no hay controles y con 5 si`, async ({ page }) => {
  const four = await openVariant(page, ID, `${ID}-cuatro`)
  await expect(four.locator('.summary')).toHaveText('4 de 4')
  await expect(four.getByRole('button')).toHaveCount(0)
  const five = await openVariant(page, ID, `${ID}-cinco`)
  await expect(five.getByRole('navigation', { name: 'Paginación' })).toBeVisible()
  await expect(five.getByRole('button', { name: 'Filas por página' })).toBeVisible()
})

test(`@flow ${ID} el salto fuera de rango se acota y se avisa`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-salto`)
  const input = root.getByRole('textbox', { name: 'Ir a la página' })
  await input.fill('99')
  await input.press('Enter')
  await expect(input).toHaveValue('4')
  await expect(root.locator('.notice')).toHaveText('Las páginas van de 1 a 4; se muestra la 4')
})
