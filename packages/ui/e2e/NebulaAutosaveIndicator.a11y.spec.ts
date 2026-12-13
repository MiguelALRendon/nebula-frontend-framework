import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaautosaveindicator'
const VARIANTES: readonly string[] = VARIANTS.NebulaAutosaveIndicator

axeSuite({ storyId: ID, variants: VARIANTES })

for (const combo of buildMatrix()) {
  for (const estado of ['saving', 'saved', 'error']) {
    test(`@a11y ${ID}-${estado} contraste de texto e icono ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, ID, `${ID}-${estado}`)
      await applyCombo(page, combo)
      await expectContrast(page, root.locator('.as-label'), 'texto', 1)
      await expectContrast(page, root.locator('.as-state .n-icon'), 'icono', 1)
      if (estado === 'saved') await expectContrast(page, root.locator('.as-time'), 'texto', 1)
    })
  }

  test(`@a11y ${ID} Tab llega a Reintentar con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.as-retry .btn-label'), 'texto', 1)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('button', { name: 'Reintentar' }))
  })
}

test(`@a11y ${ID} las regiones vivas están separadas y montadas desde el inicio`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-interactivo`)
  const status = root.getByRole('status')
  const alert = root.getByRole('alert')
  await expect(status).toHaveCount(1)
  await expect(alert).toHaveCount(1)
  await expect(root.locator('[role=status] [role=alert], [role=alert] [role=status]')).toHaveCount(0)
  await root.getByRole('button', { name: 'saving' }).click()
  await expect(status).toHaveText('Guardando')
  await root.getByRole('button', { name: 'saved' }).click()
  await expect(status).toContainText('Guardado')
  await root.getByRole('button', { name: 'error' }).click()
  await expect(alert).toHaveText('Error al guardar')
  await expect(status).toBeEmpty()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-autosave, .n-autosave *'))
  })
}
