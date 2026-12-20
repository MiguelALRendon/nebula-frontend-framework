import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, MOBILE_WIDTH, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaformactions'
const VARIANTES: readonly string[] = VARIANTS.NebulaFormActions

axeSuite({ storyId: ID, variants: VARIANTES })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de aviso, icono y botones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-dirty`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.fa-notice span'), 'texto', 1)
    await expectContrast(page, root.locator('.fa-notice .n-icon'), 'icono', 1)
    await expectContrast(page, root.locator('.fa-bar .btn-label'), 'texto', 2)
  })

  test(`@a11y ${ID} Tab llega a Guardar y Cancelar con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-dirty`)
    await applyCombo(page, combo)
    await root.locator('input').last().focus()
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('button', { name: 'Guardar' }))
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('button', { name: 'Cancelar' }))
  })
}

for (const width of [800, MOBILE_WIDTH]) {
  test(`@a11y ${ID} el grupo tiene nombre y la barra no tapa el foco a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 320 })
    const root = await openVariant(page, ID, `${ID}-dirty`)
    const bar = root.getByRole('group', { name: 'Acciones del formulario' })
    await expect(bar).toBeVisible()
    const inputs = root.locator('input')
    const total = await inputs.count()
    for (let index = 0; index < total; index += 1) {
      await page.keyboard.press('Tab')
      await expect(inputs.nth(index)).toBeFocused()
      await expect
        .poll(
          async () => {
            const field = (await inputs.nth(index).boundingBox())!
            return (await bar.boundingBox())!.y - (field.y + field.height)
          },
          { message: `campo ${index}` },
        )
        .toBeGreaterThanOrEqual(0)
    }
  })
}

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-dirty`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-form-actions, .n-form-actions *'))
  })
}
