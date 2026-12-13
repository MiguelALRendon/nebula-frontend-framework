import { expect, test } from '@playwright/test'
import { auditFailures, auditStory } from './a11y'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant, sandboxUrl } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulatable'
const VARIANTES: readonly string[] = VARIANTS.NebulaTable

axeSuite({ storyId: ID, variants: VARIANTES })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} tarjetas a 390px sin violaciones axe ${combo.id}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const result = await auditStory(page, sandboxUrl(ID, `${ID}-movil`), combo)
    expect(auditFailures(result, true)).toEqual([])
    await expect(page.getByRole('list', { name: 'Pedidos' })).toBeVisible()
  })

  test(`@a11y ${ID} contraste de encabezados, celdas, totales e iconos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-totales`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('thead button.sort'), 'texto', 3)
    await expectContrast(page, root.locator('tbody tr').first().locator('td'), 'texto', 3)
    await expectContrast(page, root.locator('tfoot th'), 'texto', 1)
    await expectContrast(page, root.locator('thead button.sort svg'), 'icono', 3)
  })

  test(`@a11y ${ID} contraste de la fila seleccionada ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccion`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('tbody tr.selected td:not(.control-cell)'), 'texto', 3)
  })
}

test(`@a11y ${ID} se recorre con teclado con foco visible`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-seleccion`)
  const header = root.getByRole('checkbox', { name: 'Seleccionar todas' })
  await page.keyboard.press('Tab')
  await expectFocusRing(page, header)
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('button', { name: 'Folio' }))
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  const row = root.locator('tbody tr').first()
  await expectFocusRing(page, row)
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('events')).toHaveText('row-click:1')
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('checkbox', { name: 'Seleccionar PED-001' }))
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-seleccion`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-table, .n-table *'))
  })
}
