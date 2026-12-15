import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { openDrawer } from './overlayOpeners'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaDrawer) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebuladrawer-${variant} ${combo.id} sin violaciones axe y con contraste suficiente`, async ({ page }) => {
      const drawer = await openDrawer(page, variant)
      await applyCombo(page, combo)
      await drawer.evaluate((element) => element.setAttribute('id', 'panel-auditado'))
      await expectDialogClean(page, drawer)
      await expectContrast(page, drawer.locator('h3'), 'texto', 1)
      await expectContrast(page, drawer.locator('.drawer-body p'), 'texto', 1)
      await expectContrast(page, drawer.locator('.drawer-close .n-icon'), 'icono', 1)
      if (combo.motion === 'reduce') await expectNoTransitions(drawer)
    })
  }
}

test('@a11y nebuladrawer el foco entra, no sale con Tab, se ve y Escape lo devuelve', async ({ page }) => {
  const drawer = await openDrawer(page, 'cerrado')
  const inside = () => drawer.evaluate((element) => element.contains(document.activeElement))
  await expect.poll(inside).toBe(true)
  for (let step = 0; step < 5; step += 1) {
    await page.keyboard.press('Tab')
    expect(await inside()).toBe(true)
  }
  const close = drawer.getByRole('button', { name: 'Cerrar panel' })
  await close.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  await expectFocusRing(page, close)
  await page.keyboard.press('Escape')
  await expect(drawer).toHaveCount(0)
  await expect(page.getByTestId('story-root').getByRole('button', { name: 'Abrir' })).toBeFocused()
})
