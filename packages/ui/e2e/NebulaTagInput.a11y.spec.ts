import { expect, test } from '@playwright/test'
import { axeSuite, ringSuite } from './suites'
import { expectContrast, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulataginput'
const VARIANTES: readonly string[] = VARIANTS.NebulaTagInput

axeSuite({ storyId: ID, variants: VARIANTES })
ringSuite(ID, [
  {
    variant: 'con-etiquetas',
    targets: [
      { selector: '.tg-field', count: 1 },
      { selector: '.tag-chip', count: 3 },
    ],
  },
])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el mensaje de rechazo no tiene violaciones axe y mide contraste ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await root.locator('.tg-input').fill('urgente')
    await root.locator('.tg-input').press('Enter')
    await expect(root.locator('.tg-note.is-error')).toContainText('La etiqueta ya existe.')
    await expectContrast(page, root.locator('.tg-note.is-error span'), 'texto', 1)
    await expectContrast(page, root.locator('.tg-note.is-error .n-icon'), 'icono', 1)
    await expectContrast(page, root.locator('.tg-label'), 'texto', 1)
    await expectContrast(page, root.locator('.tg-count'), 'texto', 1)
    await expectContrast(page, root.locator('.tag-chip-text'), 'texto', 1)
    await expectContrast(page, root.locator('.tag-chip-remove .n-icon'), 'icono', 1)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.tg-input'), root.locator('.tg-field'))
  })
}

test(`@a11y ${ID} el motivo de rechazo describe el campo y se anuncia`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-error`)
  await root.locator('.tg-input').fill('urgente')
  await root.locator('.tg-input').press('Enter')
  const note = root.getByRole('status')
  await expect(note).toHaveAttribute('aria-live', 'polite')
  await expect(root.locator('.tg-input')).toHaveAttribute('aria-describedby', (await note.getAttribute('id'))!)
  await expect(root.locator('.tg-input')).toHaveAttribute('aria-invalid', 'true')
})

test(`@a11y ${ID} cada quitar tiene nombre y Tab los alcanza`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-etiquetas`)
  await page.keyboard.press('Tab')
  await expect(root.getByRole('button', { name: 'Quitar urgente' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(root.locator('.tag-chip-text')).toHaveText(['cliente', 'facturación'])
  await expect(root.locator('.tg-input')).toBeFocused()
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('.tg-input')).not.toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-etiquetas`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.tag-chip-remove'))
  })
}
