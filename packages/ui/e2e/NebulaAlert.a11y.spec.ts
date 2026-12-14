import { expect, test } from '@playwright/test'
import { feedbackA11ySuite } from './feedbackSuites'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

feedbackA11ySuite({ storyId: 'nebulaalert', variants: VARIANTS.NebulaAlert }, ['.title', '.text'], '.alert > .ic')

test('@a11y nebulaalert de error muestra icono, texto y acción, y los botones responden al teclado', async ({ page }) => {
  const root = await openVariant(page, 'nebulaalert', 'nebulaalert-error')
  const alert = root.getByRole('alert')
  await expect(alert.locator('.ic')).toBeVisible()
  await expect(alert).toContainText('Revisa los campos marcados.')
  await alert.getByRole('button', { name: 'Reintentar' }).focus()
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('evento')).toHaveText('action')
  await alert.getByRole('button', { name: 'Cerrar aviso' }).focus()
  await page.keyboard.press('Space')
  await expect(root.getByTestId('evento')).toHaveText('dismiss')
})

test('@a11y nebulaalert en inglés traduce la etiqueta de cierre', async ({ page }) => {
  const root = await openVariant(page, 'nebulaalert', 'nebulaalert-ingles')
  await expect(root.getByRole('button', { name: 'Dismiss alert' })).toBeVisible()
})
