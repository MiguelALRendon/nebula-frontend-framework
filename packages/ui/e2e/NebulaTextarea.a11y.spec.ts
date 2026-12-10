import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectFieldRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'nebulatextarea'
const VARIANTS = ['vacio', 'con-texto', 'hover', 'presionado', 'foco', 'limite-cercano', 'limite-alcanzado', 'error', 'deshabilitado', 'maximo-filas', 'sin-autoajuste']

axeSuite({ storyId: ID, variants: VARIANTS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, texto y contador ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-texto`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.ta-label'), 'texto', 1)
    await expectContrast(page, root.locator('.ta-input'), 'texto', 1)
    await expectContrast(page, root.locator('.ta-count'), 'texto', 1)
  })

  test(`@a11y ${ID} contraste de los avisos de limite y de error ${combo.id}`, async ({ page }) => {
    const near = await openVariant(page, ID, `${ID}-limite-cercano`)
    await applyCombo(page, combo)
    await expectContrast(page, near.locator('.ta-count'), 'texto', 1)
    await expectContrast(page, near.locator('.ta-limit'), 'texto', 1)
    await expectContrast(page, near.locator('.ta-limit .n-icon'), 'icono', 1)
    const full = await openVariant(page, ID, `${ID}-limite-alcanzado`)
    await applyCombo(page, combo)
    await expectContrast(page, full.locator('.ta-limit'), 'texto', 1)
    await expectContrast(page, full.locator('.ta-limit .n-icon'), 'icono', 1)
    const bad = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, bad.locator('.ta-msg'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab enfoca el area con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.ta-input'), root.locator('.ta-field'))
  })
}

test(`@a11y ${ID} pegar 40 caracteres con limite 10 deja 10 y avisa del limite`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-limite-cercano`)
  await root.locator('.ta-input').fill('x'.repeat(40))
  await expect(root.locator('.ta-input')).toHaveValue('x'.repeat(10))
  await expect(root.locator('.ta-count')).toHaveText('10 / 10')
  await expect(root.locator('.ta-limit')).toHaveText('Límite alcanzado')
  await expect(root.locator('.ta-limit')).toHaveAttribute('aria-live', 'polite')
})

test(`@a11y ${ID} el contador no es una region viva y el aviso solo aparece al cruzar el umbral`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await expect(root.locator('.ta-count')).not.toHaveAttribute('aria-live', /.+/)
  await expect(root.locator('.ta-limit')).toHaveText('')
})

test(`@a11y ${ID} un error se anuncia con aria-invalid y aria-describedby`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-error`)
  const area = root.locator('.ta-input')
  await expect(area).toHaveAttribute('aria-invalid', 'true')
  const describedBy = (await area.getAttribute('aria-describedby')) ?? ''
  expect(describedBy).not.toBe('')
  await expect(root.locator(`[id="${describedBy}"]`)).toContainText('Las notas son obligatorias')
})

test(`@a11y ${ID} el area deshabilitada no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('.ta-input')).not.toBeFocused()
})

test(`@a11y ${ID} el nombre accesible es la etiqueta`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await expect(root.locator('.ta-input')).toHaveAccessibleName('Notas')
})
ringSuite('nebulatextarea', [{ variant: 'con-texto', targets: [{ selector: '.ta-field', count: 1 }] }])
