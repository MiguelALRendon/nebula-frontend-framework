import { expect, test } from '@playwright/test'
import { expectContrast, expectFillContrast } from './a11y-checks'
import { narrowSuite } from './feedbackSuites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulastatusdot', variants: VARIANTS.NebulaStatusDot }

axeSuite(spec)
narrowSuite(spec)

for (const variant of spec.variants) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulastatusdot-${variant} contraste de texto, icono y punto ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
      await applyCombo(page, combo)
      await expectContrast(page, root.locator('.text'), 'texto', 1)
      await expectContrast(page, root.locator('.ic'), 'icono', 1)
      await expectFillContrast(root.locator('.dot'), root, 1)
    })
  }
}

test('@a11y nebulastatusdot muestra icono y texto en los tres sub-estados de presencia', async ({ page }) => {
  for (const [variant, text] of [
    ['en-linea', 'En línea'],
    ['ocupado', 'Ocupado'],
    ['desconectado', 'Desconectado'],
  ]) {
    const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
    await expect(root.locator('.text')).toHaveText(text)
    await expect(root.locator('.ic')).toBeVisible()
  }
})
