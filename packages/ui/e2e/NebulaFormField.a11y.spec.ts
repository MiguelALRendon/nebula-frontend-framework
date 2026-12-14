import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaformfield'
const VARIANTES: readonly string[] = VARIANTS.NebulaFormField

axeSuite({ storyId: ID, variants: VARIANTES })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, ayuda, error e icono ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.n-field-label'), 'texto', 1)
    await expectContrast(page, root.locator('.ff-hint'), 'texto', 1)
    await expectContrast(page, root.locator('.ff-error span'), 'texto', 1)
    await expectContrast(page, root.locator('.ff-error .n-icon'), 'icono', 1)
  })

  test(`@a11y ${ID} Tab llega al control del slot con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('textbox', { name: 'Nombre completo' }))
  })
}

test(`@a11y ${ID} el control queda descrito por ayuda y error y marcado como inválido`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-error`)
  const control = root.getByRole('textbox')
  await expect(control).toHaveAttribute('aria-invalid', 'true')
  await expect(control).toHaveAccessibleDescription('Como aparece en la identificación oficial. Escribe el nombre completo.')
  await expect(root.getByRole('alert')).toHaveText('Escribe el nombre completo.')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.ff, .ff *'))
  })
}

test(`@a11y ${ID} la marca de obligatorio usa el color de error`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-obligatorio`)
  const colors = await root.locator('.req').evaluate((mark) => {
    const probe = document.createElement('span')
    probe.style.color = 'var(--error-ic)'
    mark.after(probe)
    return [getComputedStyle(mark).color, getComputedStyle(probe).color]
  })
  expect(colors[0]).toBe(colors[1])
})
