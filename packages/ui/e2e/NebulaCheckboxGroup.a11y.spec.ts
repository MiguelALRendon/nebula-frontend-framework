import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'nebulacheckboxgroup'
const VARIANTS = ['reposo', 'parcial', 'completo', 'hover', 'presionado', 'foco', 'opcion-deshabilitada', 'deshabilitado']

axeSuite({ storyId: ID, variants: VARIANTS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de leyenda, textos y contador ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-parcial`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.cg-legend'), 'texto', 1)
    await expectContrast(page, root.locator('.cg-text'), 'texto', 4)
    await expectContrast(page, root.locator('.cg-count'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab enfoca la casilla general con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('[role=checkbox]').first())
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el texto deshabilitado conserva 4.5:1 ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-opcion-deshabilitada`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.cg-row.is-disabled .cg-text'), 'texto', 1)
  })
}

test(`@a11y ${ID} Space en la general marca todas, de nuevo las limpia`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-parcial`)
  const boxes = root.locator('[role=checkbox]')
  await expect(boxes.first()).toHaveAttribute('aria-checked', 'mixed')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await expect(boxes.first()).toHaveAttribute('aria-checked', 'true')
  await expect(root.locator('[aria-checked=true]')).toHaveCount(4)
  await expect(root.locator('.cg-count')).toHaveText('3 de 3 seleccionados')
  await page.keyboard.press('Space')
  await expect(root.locator('[aria-checked=true]')).toHaveCount(0)
  await expect(root.locator('.cg-count')).toHaveText('0 de 3 seleccionados')
})

test(`@a11y ${ID} cada casilla se anuncia con su etiqueta`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  for (const name of ['Seleccionar todos', 'Consultar', 'Editar', 'Eliminar']) {
    await expect(root.getByRole('checkbox', { name })).toHaveCount(1)
  }
})

test(`@a11y ${ID} la casilla deshabilitada no entra en el orden de tabulacion`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-opcion-deshabilitada`)
  const boxes = root.locator('[role=checkbox]')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(boxes.nth(1)).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(boxes.nth(2)).not.toBeFocused()
  await expect(boxes.nth(3)).toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-completo`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.cb'))
  })
}
ringSuite('nebulacheckboxgroup', [{ variant: 'parcial', targets: [{ selector: '.cb', count: 4 }] }])
