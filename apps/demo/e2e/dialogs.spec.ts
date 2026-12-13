import { expect, test } from '@playwright/test'

test('el catálogo abre el diálogo y Escape lo cierra devolviendo el foco', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('button', { name: 'Catálogo visual' })
    .or(page.getByRole('treeitem', { name: 'Catálogo visual' }))
    .first()
    .click()
  const trigger = page.getByRole('button', { name: 'Modal', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: 'Ventana modal' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
})
