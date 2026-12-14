import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, collectErrors, densityCombos, MIN_TOUCH_PX, openVariant, settled, sizesOf } from './helpers'
import type { SuiteSpec } from './suites'

const NARROW_WIDTH = 320

export async function openServiceDialog(page: Page, storyId: string, variant: string): Promise<Locator> {
  const root = await openVariant(page, storyId, `${storyId}-${variant}`)
  await root.getByRole('button', { name: 'Abrir' }).click()
  const dialog = page.getByRole('dialog')
  await settled(dialog)
  return dialog
}

export function serviceDialogSuite({ storyId, variants }: SuiteSpec, texts: string): void {
  for (const variant of variants) {
    for (const combo of buildMatrix()) {
      test(`@a11y ${storyId}-${variant} ${combo.id} sin violaciones axe, con contraste y sin transiciones reducidas`, async ({ page }) => {
        const dialog = await openServiceDialog(page, storyId, variant)
        await applyCombo(page, combo)
        await dialog.evaluate((element) => element.setAttribute('id', 'dialogo-auditado'))
        await expectDialogClean(page, dialog)
        await expectContrast(page, dialog.locator('.dh h3'), 'texto', 1)
        await expectContrast(page, dialog.locator(texts), 'texto', 1)
        await expectContrast(page, dialog.locator('.df .btn-label'), 'texto', 2)
        if (combo.motion === 'reduce') await expectNoTransitions(dialog.locator('.df button'))
      })
    }

    for (const combo of densityCombos()) {
      test(`@density ${storyId}-${variant} botones de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
        const dialog = await openServiceDialog(page, storyId, variant)
        await applyCombo(page, combo)
        const sizes = await sizesOf(dialog.locator('button'))
        expect(sizes).toHaveLength(3)
        for (const size of sizes) {
          expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
          expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
        }
      })
    }

    test(`@browsers ${storyId}-${variant} abre sin errores y cabe en ${NARROW_WIDTH}px`, async ({ page }) => {
      const errors = collectErrors(page)
      await page.setViewportSize({ width: NARROW_WIDTH, height: 640 })
      const dialog = await openServiceDialog(page, storyId, variant)
      const box = (await dialog.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(NARROW_WIDTH + 1)
      expect(await dialog.locator('.db').evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0)
      expect(errors).toEqual([])
    })
  }

  test(`@a11y ${storyId} el foco no sale con Tab, los botones muestran anillo y Escape lo devuelve`, async ({ page }) => {
    const dialog = await openServiceDialog(page, storyId, variants[0])
    const inside = () => dialog.evaluate((element) => element.contains(document.activeElement))
    for (let step = 0; step < 5; step += 1) {
      await page.keyboard.press('Tab')
      expect(await inside()).toBe(true)
    }
    for (const name of ['Cancelar', 'Aceptar', 'Cerrar ventana']) {
      const button = dialog.getByRole('button', { name })
      await button.focus()
      await page.keyboard.press('Shift+Tab')
      await page.keyboard.press('Tab')
      await expectFocusRing(page, button)
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(page.getByTestId('story-root').getByRole('button', { name: 'Abrir' })).toBeFocused()
  })
}
