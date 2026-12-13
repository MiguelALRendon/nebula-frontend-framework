import { expect, test } from '@playwright/test'
import { openVariant } from './helpers'

const ID = 'nebulaappcontainer'

test(`@flow ${ID} elegir un item abre su pestaña, cambia el titulo y lo marca`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-default`)
  const item = root.locator('.n-sidebar [data-id="clientes"]')
  await item.click()
  await expect(root.getByRole('tab', { name: 'Clientes' })).toHaveAttribute('aria-selected', 'true')
  await expect(root.getByRole('heading', { level: 1 })).toHaveText('Clientes')
  await expect(item).toHaveAttribute('aria-current', 'page')
  await expect(root.getByTestId('events')).toHaveText('navegar:clientes')
})

test(`@flow ${ID} abrir una hija desde la barra y cerrar la madre cierra la hija`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-default`)
  await root.locator('.n-sidebar [data-id="proyectos"]').click()
  await root.getByRole('button', { name: 'Expandir Proyectos' }).click()
  await root.locator('.n-sidebar [data-id="atlas"]').click()
  await expect(root.getByRole('heading', { level: 1 })).toHaveText('Atlas')
  await expect(root.locator('.bc-link')).toHaveText(['Proyectos'])
  await expect(root.locator('.bc-text')).toHaveText('Gestión')
  await root.locator('[data-item="proyectos"] .tab-close').click()
  await expect(root.getByRole('tab')).toHaveText(['Inicio'])
  await expect(root.getByRole('heading', { level: 1 })).toHaveText('Inicio')
})

test(`@flow ${ID} en movil el panel abre pestañas, el menu contextual queda encima y el velo lo cierra`, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  const root = await openVariant(page, ID, `${ID}-movil`)
  await expect(root.locator('.n-sidebar')).toHaveCount(0)
  await root.getByRole('button', { name: 'Abrir navegación' }).click()
  const panel = page.getByRole('dialog', { name: 'Navegación principal' })
  await panel.locator('[data-id="clientes"]').click({ button: 'right' })
  await page.getByRole('menuitem', { name: 'Abrir' }).click()
  await expect(panel).toHaveCount(0)
  await expect(root.getByRole('heading', { level: 1 })).toHaveText('Clientes')
  await root.getByRole('button', { name: 'Abrir navegación' }).click()
  await page.mouse.click(370, 350)
  await expect(panel).toHaveCount(0)
})
