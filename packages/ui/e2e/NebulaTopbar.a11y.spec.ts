import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFieldRing, expectFocusRing, expectCircleFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, settled } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulatopbar'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaTopbar })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de migas, titulo y busqueda ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.tb-crumb'), 'texto', 2)
    await expectContrast(page, root.locator('.tb-heading'), 'texto', 1)
    await expectContrast(page, root.locator('.tb-search kbd'), 'texto', 1)
    await expectContrast(page, root.locator('.tb-search .n-field-box svg'), 'icono', 1)
  })

  test(`@a11y ${ID} el panel de resultados no tiene violaciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-resultados`)
    await applyCombo(page, combo)
    await root.getByRole('combobox', { name: 'Buscar' }).focus()
    const panel = page.getByRole('dialog', { name: 'Resultados' })
    await expect(panel).toBeVisible()
    await panel.evaluate((element) => Promise.allSettled(element.getAnimations({ subtree: true }).map((animation) => animation.finished)))
    await expectDialogClean(page, panel)
  })
}

test(`@a11y ${ID} recorre migas, busqueda, resultados y Esc con teclado`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-resultados`)
  const field = root.getByRole('combobox', { name: 'Buscar' })
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('link', { name: 'Gestión' }))
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('link', { name: 'Proyectos' }))
  await page.keyboard.press('Tab')
  await settled(root.locator('.tb-search .n-field-box'))
  await expectFieldRing(page, field, root.locator('.tb-search .n-field-box'))
  await page.keyboard.press('Tab')
  await expectCircleFocusRing(page, root.getByRole('button', { name: 'Limpiar búsqueda' }))
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('button', { name: 'Proyecto Atlas (pro)' }))
  await page.keyboard.press('Escape')
  await expect(field).toBeFocused()
  await expect(root.getByRole('dialog')).toHaveCount(0)
  await expect(field).toHaveValue('pro')
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('events')).toHaveText('buscar:pro')
})

test(`@a11y ${ID} en movil recorre menu, busqueda y acciones con foco visible`, async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 })
  const root = await openVariant(page, ID, `${ID}-movil`)
  await expect(root.locator('.tb-crumbs')).toHaveCount(0)
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('button', { name: 'Abrir navegación' }))
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('events')).toHaveText('menu')
  await page.keyboard.press('Tab')
  await expectFieldRing(page, root.getByRole('searchbox', { name: 'Buscar' }), root.locator('.tb-search .n-field-box'))
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('button', { name: 'Nuevo proyecto' }))
})

for (const combo of buildMatrix().filter((entry) => entry.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.tb-search'))
  })
}
