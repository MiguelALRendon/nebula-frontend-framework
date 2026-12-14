import { expect, test } from '@playwright/test'
import { expectContrast } from './a11y-checks'
import { narrowSuite } from './feedbackSuites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulatag', variants: VARIANTS.NebulaTag }

axeSuite(spec)
narrowSuite(spec)

for (const variant of spec.variants) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulatag-${variant} contraste de texto e icono ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
      await applyCombo(page, combo)
      await expectContrast(page, root.locator('.text'), 'texto', 1)
      await expectContrast(page, root.locator('.ic'), 'icono', 1)
    })
  }
}

test('@a11y nebulatag con sub-estado muestra el texto del catálogo', async ({ page }) => {
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-sub-estado`)
  await expect(root.locator('.tag')).toHaveClass(/t-error/)
  await expect(root.locator('.text')).toHaveText('Cancelado')
})
