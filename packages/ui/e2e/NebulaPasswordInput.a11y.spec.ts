import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectFieldRing, expectFillContrast, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'nebulapasswordinput'
const VARIANTS = ['oculta', 'visible', 'nivel-0', 'nivel-1', 'nivel-2', 'nivel-3', 'nivel-4', 'vacio', 'hover', 'presionado', 'foco', 'deshabilitado']
const NIVELES = ['nivel-0', 'nivel-1', 'nivel-2', 'nivel-3', 'nivel-4']

axeSuite({ storyId: ID, variants: VARIANTS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, texto, ayuda e icono del ojo ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-oculta`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.pw-label'), 'texto', 1)
    await expectContrast(page, root.locator('.pw-hint'), 'texto', 1)
    await expectContrast(page, root.locator('.pw-input'), 'texto', 1)
    await expectContrast(page, root.locator('.pw-eye .n-icon'), 'icono', 1)
  })

  for (const nivel of NIVELES) {
    test(`@a11y ${ID}-${nivel} contraste del texto, icono y segmentos ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, ID, `${ID}-${nivel}`)
      await applyCombo(page, combo)
      await expectContrast(page, root.locator('.pw-text'), 'texto', 1)
      await expectContrast(page, root.locator('.pw-icon'), 'icono', 1)
      const filled = Number(nivel.slice(-1))
      if (filled > 0) await expectFillContrast(root.locator('.pw-seg.is-on'), root, filled)
    })
  }

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-oculta`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.pw-input'), root.locator('.pw-field'))
  })
}

test(`@a11y ${ID} el ojo alterna visible y oculto con teclado y anuncia su estado`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-oculta`)
  const eye = root.getByRole('button', { name: 'Mostrar contraseña' })
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(eye).toBeFocused()
  await page.keyboard.press('Space')
  await expect(root.locator('.pw-input')).toHaveAttribute('type', 'text')
  await expect(root.getByRole('button', { name: 'Ocultar contraseña' })).toHaveAttribute('aria-pressed', 'true')
})

test(`@a11y ${ID} escribir abc muestra nivel bajo y Tr0ub4dor&3xyz nivel alto`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await page.keyboard.press('Tab')
  await page.keyboard.type('abc')
  await expect(root.locator('.pw-text')).toHaveText('Fortaleza: Muy débil')
  await root.locator('.pw-input').fill('Tr0ub4dor&3xyz')
  await expect(root.locator('.pw-text')).toHaveText('Fortaleza: Excelente')
  await expect(root.locator('.pw-info')).toHaveAttribute('aria-live', 'polite')
})

test(`@a11y ${ID} el campo y el ojo deshabilitados no reciben foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('.pw-input')).not.toBeFocused()
  await expect(root.locator('.pw-eye')).toBeDisabled()
})

test(`@a11y ${ID} el nombre accesible es la etiqueta`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-oculta`)
  await expect(root.locator('.pw-input')).toHaveAccessibleName('Contraseña')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-oculta`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.pw-eye'))
  })
}
ringSuite('nebulapasswordinput', [{ variant: 'oculta', targets: [{ selector: '.pw-field', count: 1 }, { selector: '.pw-eye', count: 1 }] }, { variant: 'visible', targets: [{ selector: '.pw-eye', count: 1 }] }])
