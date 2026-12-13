import { expect, test } from '@playwright/test'
import { openVariant, settled } from './helpers'

const ID = 'nebulatabstrip'

test(`@flow ${ID} colapsar el grupo oculta las hijas y el indicador sigue a la activa`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-grupo`)
  const liquid = root.locator('.liquid')
  await root.getByRole('tab', { name: 'Atlas' }).click()
  await settled(liquid)
  const before = (await liquid.boundingBox())!
  await root.getByRole('tab', { name: 'Atlas' }).press('ArrowRight')
  await expect(root.getByRole('tab', { name: 'Boreal' })).toHaveAttribute('aria-selected', 'true')
  await expect.poll(async () => (await liquid.boundingBox())!.x).toBeGreaterThan(before.x)
  await root.locator('.group-toggle').click()
  await expect(root.getByRole('tab', { name: 'Boreal' })).toHaveCount(0)
  await expect(root.getByRole('tab', { name: 'Proyectos' })).toHaveAttribute('aria-selected', 'true')
  await settled(liquid)
  const tab = (await root.locator('[data-item="proyectos"]').boundingBox())!
  expect((await liquid.boundingBox())!.x).toBeCloseTo(tab.x, 0)
})

test(`@flow ${ID} cerrar las demas deja la fija y la elegida`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-grupo`)
  await root.getByRole('tab', { name: 'Clientes' }).click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Cerrar las demás' }).click()
  await expect(root.getByRole('tab')).toHaveText(['Inicio', 'Clientes'])
})

test(`@flow ${ID} con muchas pestañas la activa queda a la vista y en estrecho solo ella`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-desbordado`)
  const active = root.getByRole('tab', { name: 'Documento 20' })
  await expect(active).toBeInViewport()
  await page.setViewportSize({ width: 375, height: 640 })
  await expect(root.getByRole('tab')).toHaveCount(1)
  await root.getByRole('button', { name: 'Todas las pestañas (30)' }).click()
  await page.getByRole('menuitem', { name: 'Clientes' }).click()
  await expect(root.getByRole('tab', { name: 'Clientes' })).toBeVisible()
})
