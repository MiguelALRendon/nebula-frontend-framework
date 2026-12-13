import { expect, test, type Locator, type Page } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectFieldRing, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaform'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaForm })

const tabTo = async (page: Page, target: Locator): Promise<void> => {
  await page.keyboard.press('Tab')
  await expectFocusRing(page, target)
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de errores y resumen ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-errores`)
    await applyCombo(page, combo)
    await expect(root.locator('.nf-summary')).toBeVisible()
    await expectContrast(page, root.locator('.nf-summary-title span'), 'texto', 1)
    await expectContrast(page, root.locator('.nf-summary-title .n-icon'), 'icono', 1)
    await expectContrast(page, root.locator('.nf-summary-link'), 'texto', 2)
    await expectContrast(page, root.locator('.ff-error span'), 'texto', 2)
    await expectContrast(page, root.locator('.ff-error .n-icon'), 'icono', 2)
    await expectContrast(page, root.locator('.fs-title'), 'texto', 2)
  })

  test(`@a11y ${ID} contraste de solo lectura ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-solo-lectura`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('dt'), 'texto', 6)
    await expectContrast(page, root.locator('dd'), 'texto', 6)
  })

  test(`@a11y ${ID} recorrido completo por teclado con foco visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-secciones`)
    await applyCombo(page, combo)
    const nombre = root.getByRole('textbox', { name: 'Nombre' })
    await page.keyboard.press('Tab')
    await expectFieldRing(page, nombre, root.locator('.control').filter({ has: page.locator('input[type="text"]') }))
    await tabTo(page, root.getByRole('button', { name: 'País' }))
    await tabTo(page, root.getByRole('button', { name: 'Inicio' }))
    const importe = root.getByRole('spinbutton', { name: 'Importe' })
    await page.keyboard.press('Tab')
    await expectFieldRing(page, importe, root.locator('.nf-number .control'))
    await tabTo(page, root.getByRole('checkbox', { name: 'Acepta los términos' }))
    await tabTo(page, root.getByRole('switch', { name: 'Activo' }))
  })
}

test(`@a11y ${ID} el formulario tiene nombre y el enlace del resumen enfoca su control`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-errores`)
  await expect(root.getByRole('form', { name: 'Alta de cliente' })).toBeVisible()
  await expect(root.locator('.nf-summary')).toContainText('Hay 2 errores en el formulario.')
  await expect(root.getByRole('textbox', { name: 'Nombre' })).toBeFocused()
  await root.getByRole('link', { name: /Acepta los términos/ }).focus()
  await page.keyboard.press('Enter')
  await expect(root.getByRole('checkbox', { name: 'Acepta los términos' })).toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-secciones`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-form, .n-form *'))
  })
}
