import { expect, test } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulasearchinput'
const ESTADOS: readonly string[] = VARIANTS.NebulaSearchInput

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste del texto, la ayuda del atajo y el boton ${combo.id}`, async ({ page }) => {
    const filled = await openVariant(page, ID, `${ID}-con-texto`)
    await applyCombo(page, combo)
    await expectContrast(page, filled.locator('.si-input'), 'texto', 1)
    await expectContrast(page, filled.locator('.si-clear .n-icon'), 'icono', 1)
    await expectContrast(page, filled.locator('.si-lead'), 'icono', 1)
    const empty = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await expectContrast(page, empty.locator('.si-key'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.si-input'), root.locator('.si-field'))
  })
}

test(`@a11y ${ID} pulsar barra fuera de un campo enfoca la busqueda`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await page.keyboard.press('/')
  await expect(root.locator('.si-input')).toBeFocused()
  await expect(root.locator('.si-input')).toHaveValue('')
})

test(`@a11y ${ID} el clic en limpiar vacia y devuelve el foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-texto`)
  await root.getByRole('button', { name: 'Limpiar búsqueda' }).click()
  await expect(root.locator('.si-input')).toHaveValue('')
  await expect(root.locator('.si-input')).toBeFocused()
  await expect(root.locator('.si-clear')).toHaveCount(0)
})

test(`@a11y ${ID} Escape con texto vacia el campo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-texto`)
  await root.locator('.si-input').focus()
  await page.keyboard.press('Escape')
  await expect(root.locator('.si-input')).toHaveValue('')
})

test(`@a11y ${ID} es una region de busqueda con nombre`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await expect(root.getByRole('search', { name: 'Buscar clientes' })).toHaveCount(1)
  await expect(root.getByRole('searchbox', { name: 'Buscar clientes' })).toHaveCount(1)
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco ni atajo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('/')
  await expect(root.locator('.si-input')).not.toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-texto`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.si-clear'))
  })
}
ringSuite('nebulasearchinput', [
  {
    variant: 'con-texto',
    targets: [
      { selector: '.si-field', count: 1 },
      { selector: '.si-clear', count: 1 },
    ],
  },
])
