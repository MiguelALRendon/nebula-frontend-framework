import { expect, test } from '@playwright/test'
import { browsersSuite } from './suites'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaformfield', variants: [...VARIANTS.NebulaFormField] }, '.ff')

test('@browsers nebulaformfield el control del slot recibe el foco por teclado', async ({ page }) => {
  const root = await openVariant(page, 'nebulaformfield', 'nebulaformfield-normal')
  await page.keyboard.press('Tab')
  await expect(root.getByRole('textbox', { name: 'Nombre completo' })).toBeFocused()
})
