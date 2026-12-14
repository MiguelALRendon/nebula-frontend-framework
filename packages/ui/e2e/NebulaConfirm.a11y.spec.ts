import { expect, test } from '@playwright/test'
import { openServiceDialog, serviceDialogSuite } from './dialogSuites'
import { VARIANTS } from './variants'

serviceDialogSuite({ storyId: 'nebulaconfirm', variants: VARIANTS.NebulaConfirm }, '.message')

test('@a11y nebulaconfirm imprime false al cancelar y con Escape, y true al aceptar', async ({ page }) => {
  const dialog = await openServiceDialog(page, 'nebulaconfirm', 'basico')
  const answer = page.getByTestId('answer')
  const open = page.getByTestId('story-root').getByRole('button', { name: 'Abrir' })
  await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await expect(dialog).toHaveAccessibleDescription((await dialog.locator('.message').textContent())!.trim())
  await dialog.getByRole('button', { name: 'Cancelar' }).click()
  await expect(answer).toHaveText('false')
  await open.click()
  await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(answer).toHaveText('false')
  await expect(dialog).toHaveCount(0)
  await open.click()
  await dialog.getByRole('button', { name: 'Aceptar' }).click()
  await expect(answer).toHaveText('true')
})

test('@a11y nebulaconfirm en inglés ofrece Accept y Cancel', async ({ page }) => {
  const dialog = await openServiceDialog(page, 'nebulaconfirm', 'ingles')
  await expect(dialog.getByRole('button', { name: 'Accept' })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeVisible()
})
