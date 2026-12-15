import { expect, test } from '@playwright/test'
import { auditFailures, auditStory } from './a11y'
import { expectContrast, expectDialogClean, expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, sandboxUrl } from './helpers'
import { openContextMenu } from './overlayOpeners'
import { VARIANTS } from './variants'

for (const combo of buildMatrix()) {
  for (const variant of VARIANTS.NebulaContextMenu) {
    test(`@a11y nebulacontextmenu-${variant} ${combo.id} sin violaciones axe`, async ({ page }) => {
      const result = await auditStory(page, sandboxUrl('nebulacontextmenu', `nebulacontextmenu-${variant}`), combo)
      expect(auditFailures(result, true)).toEqual([])
    })
  }

  test(`@a11y nebulacontextmenu menu abierto ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
    const menu = await openContextMenu(page)
    await applyCombo(page, combo)
    await menu.evaluate((element) => element.setAttribute('id', 'menu-auditado'))
    await expectDialogClean(page, menu)
    await expectContrast(page, menu.getByRole('menuitem').first().locator('.l'), 'texto', 1)
    await expectContrast(page, menu.getByRole('menuitem').first().locator('.n-icon'), 'icono', 1)
  })
}

test('@a11y nebulacontextmenu se abre con el teclado, el foco se ve y Escape lo devuelve', async ({ page }) => {
  const root = await openVariant(page, 'nebulacontextmenu', 'nebulacontextmenu-reposo')
  const area = root.locator('.context-area')
  await page.keyboard.press('Tab')
  await expectFocusRing(page, area)
  await page.keyboard.press('Shift+F10')
  const menu = page.getByRole('menu')
  await expect(menu).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('menuitem', { name: 'Editar' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toHaveCount(0)
  await expect(area).toBeFocused()
})
