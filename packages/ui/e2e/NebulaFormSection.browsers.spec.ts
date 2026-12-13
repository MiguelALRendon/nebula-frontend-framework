import { expect, test } from '@playwright/test'
import { browsersSuite } from './suites'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

browsersSuite({ storyId: 'nebulaformsection', variants: [...VARIANTS.NebulaFormSection] }, '.n-form-section')

test('@browsers nebulaformsection los campos reciben el foco por teclado', async ({ page }) => {
  const root = await openVariant(page, 'nebulaformsection', 'nebulaformsection-tres')
  await page.keyboard.press('Tab')
  await expect(root.getByRole('textbox', { name: 'Nombre' })).toBeFocused()
})
