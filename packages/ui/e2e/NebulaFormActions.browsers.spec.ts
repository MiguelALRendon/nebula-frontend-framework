import { expect, test } from '@playwright/test'
import { browsersSuite } from './suites'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaformactions', variants: [...VARIANTS.NebulaFormActions] }, '.fa-bar')

test('@browsers nebulaformactions Guardar y Cancelar se activan por teclado', async ({ page }) => {
  const root = await openVariant(page, 'nebulaformactions', 'nebulaformactions-dirty')
  await expect(root.getByRole('status')).toHaveText('Cambios sin guardar')
  await root.getByRole('button', { name: 'Guardar' }).focus()
  await page.keyboard.press('Enter')
  await root.getByRole('button', { name: 'Cancelar' }).focus()
  await page.keyboard.press('Space')
  await expect(root.getByTestId('event-log').locator('li')).toHaveText(['save', 'cancel'])
})
