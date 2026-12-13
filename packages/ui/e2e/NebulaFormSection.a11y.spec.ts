import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaformsection'
const VARIANTES: readonly string[] = VARIANTS.NebulaFormSection

axeSuite({ storyId: ID, variants: VARIANTES })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de encabezado y descripción ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-descripcion`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.fs-title'), 'texto', 1)
    await expectContrast(page, root.locator('.fs-description'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab recorre los campos en orden con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-tres`)
    await applyCombo(page, combo)
    for (const name of ['Nombre', 'Correo', 'Ciudad']) {
      await page.keyboard.press('Tab')
      await expectFocusRing(page, root.getByRole('textbox', { name }))
    }
  })
}

test(`@a11y ${ID} la región toma el nombre del encabezado`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-una`)
  await expect(root.getByRole('region', { name: 'Datos de contacto' })).toBeVisible()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-tres`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-form-section, .n-form-section *'))
  })
}
