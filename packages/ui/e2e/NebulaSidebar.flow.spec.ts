import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulasidebar'

test(`@flow ${ID} buscar deja solo la rama que coincide`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-default`)
  await root.getByRole('searchbox', { name: 'Buscar módulo' }).fill('Ing')
  await expect(root.getByRole('button', { name: 'Ingresos mensuales' })).toBeVisible()
  await expect(root.locator('.sb-item')).toHaveCount(3)
})

test(`@flow ${ID} contraer deja solo iconos etiquetados y la lupa devuelve el foco al campo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-default`)
  await root.getByRole('button', { name: 'Contraer barra lateral' }).click()
  await expect(root.locator('.sb-label')).toHaveCount(0)
  await expect(root.getByRole('button', { name: 'Inicio' })).toBeVisible()
  await root.getByRole('button', { name: 'Buscar módulo' }).click()
  await expect(root.getByRole('searchbox', { name: 'Buscar módulo' })).toBeFocused()
})
