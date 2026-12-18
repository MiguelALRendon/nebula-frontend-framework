import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, collectErrors, densityCombos, MIN_TOUCH_PX, MOBILE_WIDTH, openVariant, settled, sizesOf } from './helpers'
import type { SuiteSpec } from './suites'

const CLOSE = 'Cerrar ventana'

async function openWindow(page: Page, storyId: string, variant: string, title: string): Promise<Locator> {
  const root = await openVariant(page, storyId, `${storyId}-${variant}`)
  if (variant === 'cerrado') await root.getByRole('button', { name: 'Abrir' }).click()
  const dialog = page.getByRole('dialog', { name: title })
  await settled(dialog)
  return dialog
}

export function windowA11ySuite({ storyId, variants }: SuiteSpec, title: string): void {
  for (const variant of variants) {
    for (const combo of buildMatrix()) {
      test(`@a11y ${storyId}-${variant} ${combo.id} sin violaciones axe y con contraste suficiente`, async ({ page }) => {
        const dialog = await openWindow(page, storyId, variant, title)
        await applyCombo(page, combo)
        await dialog.evaluate((element) => element.setAttribute('id', 'ventana-auditada'))
        await expectDialogClean(page, dialog)
        await expectContrast(page, dialog.locator('.dh h3'), 'texto', 1)
        await expectContrast(page, dialog.locator('.db p'), 'texto', 1)
        const icons = dialog.locator('.dh .n-icon')
        await expectContrast(page, icons, 'icono', storyId === 'nebulafloatingwindow' ? 2 : 1)
      })
    }
  }

  test(`@a11y ${storyId} el foco entra, no sale con Tab, Escape cierra y vuelve al disparador`, async ({ page }) => {
    const dialog = await openWindow(page, storyId, 'cerrado', title)
    const inside = () => dialog.evaluate((element) => element.contains(document.activeElement))
    await expect.poll(inside).toBe(true)
    await page.keyboard.press('Tab')
    expect(await inside()).toBe(true)
    await page.keyboard.press('Shift+Tab')
    expect(await inside()).toBe(true)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(page.getByTestId('story-root').getByRole('button', { name: 'Abrir' })).toBeFocused()
  })

  test(`@a11y ${storyId} el boton de cierre muestra anillo de foco con teclado`, async ({ page }) => {
    const dialog = await openWindow(page, storyId, 'con-pie', title)
    const close = dialog.getByRole('button', { name: CLOSE })
    await close.focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await expectFocusRing(page, close)
  })

  for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
    test(`@a11y ${storyId} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
      const dialog = await openWindow(page, storyId, 'abierto', title)
      await applyCombo(page, combo)
      await expectNoTransitions(dialog.getByRole('button', { name: CLOSE }))
    })
  }
}

export function windowBrowsersSuite({ storyId, variants }: SuiteSpec, title: string, draggable: boolean): void {
  for (const variant of variants) {
    test(`@browsers ${storyId}-${variant} abre sin errores y cabe en ${MOBILE_WIDTH}px`, async ({ page }) => {
      const errors = collectErrors(page)
      await page.setViewportSize({ width: MOBILE_WIDTH, height: 640 })
      const dialog = await openWindow(page, storyId, variant, title)
      const box = (await dialog.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(MOBILE_WIDTH + 1)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.y + box.height).toBeLessThanOrEqual(640 + 1)
      expect(errors).toEqual([])
    })
  }

  test(`@browsers ${storyId} ${draggable ? 'se arrastra por la cabecera y admite redimensionar' : 'no se arrastra ni se redimensiona'}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 })
    const dialog = await openWindow(page, storyId, 'abierto', title)
    const before = (await dialog.boundingBox())!
    const heading = (await dialog.getByRole('heading', { name: title }).boundingBox())!
    await page.mouse.move(heading.x + 5, heading.y + 5)
    await page.mouse.down()
    await page.mouse.move(heading.x + 65, heading.y + 45, { steps: 4 })
    await page.mouse.up()
    const after = (await dialog.boundingBox())!
    expect(Math.round(after.x - before.x)).toBe(draggable ? 60 : 0)
    expect(Math.round(after.y - before.y)).toBe(draggable ? 40 : 0)
    expect(await dialog.evaluate((element) => getComputedStyle(element).resize)).toBe(draggable ? 'both' : 'none')
    expect(Math.round(before.width)).toBe(560)
  })
}

export function windowDensitySuite({ storyId, variants }: SuiteSpec, title: string): void {
  for (const variant of variants) {
    for (const combo of densityCombos()) {
      test(`@density ${storyId}-${variant} botones de la ventana de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
        const dialog = await openWindow(page, storyId, variant, title)
        await applyCombo(page, combo)
        const sizes = await sizesOf(dialog.locator('button'))
        expect(sizes.length).toBeGreaterThan(0)
        for (const size of sizes) {
          expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
          expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
        }
      })
    }
  }

  test(`@density ${storyId} el modo compacto reduce la altura del pie`, async ({ page }) => {
    const dialog = await openWindow(page, storyId, 'con-pie', title)
    const heights: number[] = []
    for (const combo of densityCombos()) {
      await applyCombo(page, combo)
      heights.push(await dialog.locator('.df').evaluate((element) => (element as HTMLElement).offsetHeight))
    }
    expect(heights[1]).toBeLessThan(heights[0])
  })
}
