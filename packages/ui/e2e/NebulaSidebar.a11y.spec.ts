import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulasidebar'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaSidebar })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de items, grupos y activo ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.sb-item.active .sb-label'), 'texto', 1)
    await expectContrast(page, root.locator('.sb-item:not(.active) .sb-label'), 'texto', 3)
    await expectContrast(page, root.locator('.sb-heading'), 'texto', 2)
    await expectContrast(page, root.locator('.sb-item:not(.active) svg.n-icon:not(.sb-chevron)'), 'icono', 3)
    await expectContrast(page, root.locator('.sb-toggle-group svg'), 'icono', 1)
  })

  test(`@a11y ${ID} contraste de los iconos contraidos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-colapsado`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.sb-item svg'), 'icono', 4)
  })
}

test(`@a11y ${ID} llega a una hoja de tercer nivel solo con teclado`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-default`)
  const button = (name: string) => root.getByRole('button', { name, exact: true })
  const reach = async (name: string) => {
    for (let step = 0; step < 20; step += 1) {
      await page.keyboard.press('Tab')
      if (await button(name).evaluate((element) => element === document.activeElement)) break
    }
    await expectFocusRing(page, button(name))
  }
  await reach('Expandir Informes')
  await page.keyboard.press('Enter')
  await reach('Financieros')
  await page.keyboard.press('Space')
  await reach('Ingresos mensuales')
  await page.keyboard.press('Enter')
  await expect(button('Ingresos mensuales')).toHaveAttribute('aria-current', 'page')
  await expect(root.getByTestId('events')).toHaveText('select:ingresos')
})

test(`@a11y ${ID} el menu de la rama contraida no tiene violaciones`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-colapsado`)
  await root.getByRole('button', { name: 'Informes' }).focus()
  await page.keyboard.press('Enter')
  const menu = page.getByRole('menu', { name: 'Informes' })
  await expect(menu).toBeVisible()
  await expect(menu).not.toHaveClass(/pop-enter/)
  await menu.evaluate((element) => Promise.allSettled(element.getAnimations({ subtree: true }).map((animation) => animation.finished)))
  await menu.evaluate((element) => element.setAttribute('id', 'menu-rama'))
  await expectDialogClean(page, menu)
})

for (const combo of buildMatrix().filter((entry) => entry.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-default`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-sidebar, .sb-item, .sb-chevron'))
  })
}
