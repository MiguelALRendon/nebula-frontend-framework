import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { openLightbox } from './overlayOpeners'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaLightbox) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulalightbox-${variant} ${combo.id} sin violaciones axe y con contraste suficiente`, async ({ page }) => {
      const viewer = await openLightbox(page, variant)
      await applyCombo(page, combo)
      await viewer.evaluate((element) => element.setAttribute('id', 'visor-auditado'))
      await expectDialogClean(page, viewer)
      await expectContrast(page, viewer.locator('.lightbox-close .n-icon'), 'icono', 1)
      if (variant === 'vacio') await expectContrast(page, viewer.locator('.lightbox-empty'), 'texto', 1)
      else {
        await expectContrast(page, viewer.locator('.lightbox-count'), 'texto', 1)
        await expectContrast(page, viewer.locator('.lightbox-step:not(:disabled) .n-icon'), 'icono', variant === 'invalida' ? 0 : 1)
      }
      if (combo.motion === 'reduce') await expectNoTransitions(viewer)
    })
  }
}

test('@a11y nebulalightbox el foco entra, no sale con Tab, se ve y Escape lo devuelve', async ({ page }) => {
  const viewer = await openLightbox(page, 'cerrado')
  const inside = () => viewer.evaluate((element) => element.contains(document.activeElement))
  await expect.poll(inside).toBe(true)
  for (let step = 0; step < 5; step += 1) {
    await page.keyboard.press('Tab')
    expect(await inside()).toBe(true)
  }
  const next = viewer.getByRole('button', { name: 'Imagen siguiente' })
  await next.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expectFocusRing(page, next)
  await page.keyboard.press('Escape')
  await expect(viewer).toHaveCount(0)
  await expect(page.getByTestId('story-root').getByRole('button', { name: 'Abrir' })).toBeFocused()
})
