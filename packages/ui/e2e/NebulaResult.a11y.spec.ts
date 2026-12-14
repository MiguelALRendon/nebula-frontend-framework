import { expect, test } from '@playwright/test'
import { feedbackA11ySuite } from './feedbackSuites'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

feedbackA11ySuite({ storyId: 'nebularesult', variants: VARIANTS.NebulaResult }, ['.title', '.description'], '.badge .ic')

for (const code of ['403', '404', '500']) {
  test(`@a11y nebularesult-${code} muestra el código con cifras tabulares y centrado`, async ({ page }) => {
    const root = await openVariant(page, 'nebularesult', `nebularesult-${code}`)
    const digits = root.locator('.code')
    await expect(digits).toHaveText(code)
    await expect(digits).toHaveCSS('font-variant-numeric', 'tabular-nums')
    await expect(digits).toHaveCSS('text-align', 'center')
  })
}

test('@a11y nebularesult en inglés cambia los textos', async ({ page }) => {
  const root = await openVariant(page, 'nebularesult', 'nebularesult-ingles')
  await expect(root.getByRole('heading', { name: 'Access denied' })).toBeVisible()
})
