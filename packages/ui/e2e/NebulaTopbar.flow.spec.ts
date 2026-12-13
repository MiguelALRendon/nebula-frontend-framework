import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulatopbar'

test(`@flow ${ID} escribir muestra los resultados y salir del buscador los cierra`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-resultados`)
  await root.getByRole('combobox', { name: 'Buscar' }).fill('pro')
  await root.getByRole('button', { name: 'Proyecto Atlas (pro)' }).click()
  await expect(root.getByTestId('events')).toHaveText('resultado')
  await expect(root.getByRole('dialog')).toBeVisible()
  await root.locator('.story-title').click()
  await expect(root.getByRole('dialog')).toHaveCount(0)
})

test(`@flow ${ID} las migas avisan a la aplicacion y solo navegan si tienen destino`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-default`)
  await root.getByRole('link', { name: 'Gestión' }).click()
  await expect(root.getByTestId('events')).toHaveText('miga:Gestión')
  expect(new URL(page.url()).hash).toBe('')
  await root.getByRole('link', { name: 'Proyectos' }).click()
  await expect(root.getByTestId('events')).toHaveText('miga:Proyectos')
  expect(new URL(page.url()).hash).toBe('#proyectos')
})
