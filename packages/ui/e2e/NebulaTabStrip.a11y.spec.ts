import { expect, test } from '@playwright/test'
import { expectContrast, expectControlRings, expectDialogClean, expectFieldRing, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, settled } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulatabstrip'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaTabStrip })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de titulos, contador, iconos e indicador ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-colapsado`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.tab-title'), 'texto', 3)
    await expectContrast(page, root.locator('.group-count'), 'texto', 1)
    await expectContrast(page, root.locator('.tab-close svg'), 'icono', 2)
    await expectControlRings(root.locator('.liquid'), 1, 'indicador')
    await expectControlRings(root.locator('.group-toggle'), 1, 'colapsar')
  })

  test(`@a11y ${ID} el menu de pestaña no tiene violaciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-grupo`)
    await applyCombo(page, combo)
    await root.getByRole('tab', { name: 'Proyectos' }).click({ button: 'right' })
    const menu = page.getByRole('menu', { name: 'Proyectos' })
    await expect(menu).toBeVisible()
    await menu.evaluate((element) => {
      element.id = 'menu-pestana'
      return Promise.allSettled(element.getAnimations({ subtree: true }).map((animation) => animation.finished))
    })
    await settled(menu)
    await expectDialogClean(page, menu)
  })
}

test(`@a11y ${ID} recorre pestañas con flechas, menu y Supr sin ratón`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-grupo`)
  const tab = (name: string) => root.getByRole('tab', { name })
  const ring = async (name: string) => {
    const item = root.locator('.tab-item', { has: page.getByRole('tab', { name }) })
    await settled(item)
    await expectFieldRing(page, tab(name), item)
  }
  await page.keyboard.press('Tab')
  await expectFocusRing(page, root.getByRole('button', { name: 'Pestaña anterior' }))
  await page.keyboard.press('Tab')
  await ring('Proyectos')
  await expect(tab('Proyectos')).toHaveAccessibleDescription('2 detalles abiertos')
  await page.keyboard.press('ArrowRight')
  await ring('Atlas')
  await expect(tab('Atlas')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Shift+F10')
  await expect(page.getByRole('menu', { name: 'Atlas' })).toBeFocused()
  await page.keyboard.press('Escape')
  await ring('Atlas')
  await page.keyboard.press('Delete')
  await expect(root.getByTestId('events')).toHaveText('cerrar:atlas')
  await ring('Proyectos')
})

for (const combo of buildMatrix().filter((entry) => entry.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-grupo`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.liquid'))
  })
}
