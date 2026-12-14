import { expect, test } from '@playwright/test'
import { expectContrast, expectControlRings, expectFieldRing, expectFocusRing } from './a11y-checks'
import { narrowSuite } from './feedbackSuites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulachip', variants: VARIANTS.NebulaChip }

axeSuite(spec)
narrowSuite(spec)

for (const variant of spec.variants.filter((item) => item !== 'deshabilitado')) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulachip-${variant} contraste de texto, icono y contorno ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
      await applyCombo(page, combo)
      await expectContrast(page, root.locator('.chip-text'), 'texto', 1)
      await expectContrast(page, root.locator('.chip-ic'), 'icono', 1)
      await expectControlRings(root.locator('.chip'), 1, `chip ${combo.theme}`)
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y nebulachip se alterna y se quita con teclado con foco visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, spec.storyId, `${spec.storyId}-removible`)
    await applyCombo(page, combo)
    const main = root.locator('.chip-main')
    await page.keyboard.press('Tab')
    await expectFieldRing(page, main, root.locator('.chip'))
    await expect(main).toHaveAttribute('aria-pressed', 'false')
    await page.keyboard.press('Space')
    await expect(main).toHaveAttribute('aria-pressed', 'true')
    await expect(root.locator('.chip-check')).toBeVisible()
    await page.keyboard.press('Delete')
    await expect(root.getByTestId('evento')).toHaveText('remove')
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('button', { name: 'Quitar Monterrey' }))
  })
}

test('@a11y nebulachip el clic alterna y quitar no alterna la selección', async ({ page }) => {
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-removible`)
  await root.getByRole('button', { name: 'Quitar Monterrey' }).click()
  await expect(root.getByTestId('evento')).toHaveText('remove')
  await expect(root.locator('.chip-main')).toHaveAttribute('aria-pressed', 'false')
  await root.locator('.chip-main').click()
  await expect(root.locator('.chip-main')).toHaveAttribute('aria-pressed', 'true')
})
