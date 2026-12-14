import { expect, test } from '@playwright/test'
import { openServiceDialog, serviceDialogSuite } from './dialogSuites'
import { expectContrast } from './a11y-checks'
import { VARIANTS } from './variants'

serviceDialogSuite({ storyId: 'nebulaprompt', variants: VARIANTS.NebulaPrompt }, '.db label')

test('@a11y nebulaprompt vacío muestra el error enlazado y no cierra; con texto lo entrega', async ({ page }) => {
  const dialog = await openServiceDialog(page, 'nebulaprompt', 'obligatorio')
  const input = dialog.getByRole('textbox', { name: 'Nombre' })
  await expect(input).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(input).toHaveAccessibleDescription('Escribe un nombre.')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expectContrast(page, dialog.getByText('Escribe un nombre.'), 'texto', 1)
  await input.fill('Ana')
  await page.keyboard.press('Enter')
  await expect(page.getByTestId('answer')).toHaveText('Ana')
  await expect(dialog).toHaveCount(0)
})

test('@a11y nebulaprompt en inglés ofrece Accept y Cancel', async ({ page }) => {
  const dialog = await openServiceDialog(page, 'nebulaprompt', 'ingles')
  await expect(dialog.getByRole('button', { name: 'Accept' })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeVisible()
})
