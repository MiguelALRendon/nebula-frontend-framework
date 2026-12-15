import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, settled } from './helpers'
import { openPopover } from './overlayOpeners'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaPopover) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulapopover-${variant} ${combo.id} sin violaciones axe y con contraste suficiente`, async ({ page }) => {
      const popover = await openPopover(page, variant)
      await applyCombo(page, combo)
      await popover.evaluate((element) => element.setAttribute('id', 'superficie-auditada'))
      await expectDialogClean(page, popover)
      await expectContrast(page, popover.locator('.popover-body p'), 'texto', 1)
      if (variant !== 'persistente') await expectContrast(page, popover.locator('.popover-close .n-icon'), 'icono', 1)
      if (combo.motion === 'reduce') await expectNoTransitions(popover)
    })
  }
}

test('@a11y nebulapopover el disparador declara su estado, el foco se ve y Escape lo devuelve', async ({ page }) => {
  const root = await openVariant(page, 'nebulapopover', 'nebulapopover-cerrado')
  const trigger = root.getByRole('button', { name: 'Ver detalle' })
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await page.keyboard.press('Tab')
  await expect(trigger).toBeFocused()
  await page.keyboard.press('Enter')
  const popover = page.getByRole('dialog', { name: 'Contenido emergente' })
  await settled(popover)
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await expect(popover).toBeFocused()
  await page.keyboard.press('Tab')
  await expectFocusRing(page, popover.getByRole('button', { name: 'Cerrar' }))
  await page.keyboard.press('Escape')
  await expect(popover).toHaveCount(0)
  await expect(trigger).toBeFocused()
})
