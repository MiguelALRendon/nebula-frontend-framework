import { expect, test } from '@playwright/test'
import { expectContrast, expectControlRings, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { openWindows } from './overlayOpeners'

for (const combo of buildMatrix()) {
  test(`@a11y nebulawindowmanager ${combo.id} sin violaciones axe y con contraste suficiente`, async ({ page }) => {
    await openWindows(page, 'tres')
    await applyCombo(page, combo)
    const win = page.getByRole('dialog', { name: 'Entrega del viernes' })
    await win.evaluate((element) => element.setAttribute('id', 'ventana-auditada'))
    await expectDialogClean(page, win)
    await expectContrast(page, win.locator('.win-title'), 'texto', 1)
    await expectContrast(page, win.locator('.win-body p'), 'texto', 1)
    await expectContrast(page, win.locator('.win-close .n-icon'), 'icono', 1)
    await expectContrast(page, win.locator('.win-resize .n-icon'), 'icono', 1)
    await expectControlRings(win, 1, 'ventana activa')
    if (combo.motion === 'reduce') await expectNoTransitions(win)
  })
}

test('@a11y nebulawindowmanager mover, redimensionar y cerrar con teclado, con foco visible', async ({ page }) => {
  await openWindows(page, 'activa')
  const front = page.getByRole('dialog', { name: 'Cliente ficticio' })
  const move = front.getByRole('button', { name: 'Mover Cliente ficticio' })
  const grip = front.getByRole('button', { name: 'Redimensionar Cliente ficticio' })
  await front.getByRole('button', { name: 'Cerrar Cliente ficticio' }).focus()
  await page.keyboard.press('Shift+Tab')
  await expect(front.getByRole('button', { name: 'Mover y cambiar tamaño de Cliente ficticio' })).toBeFocused()
  await page.keyboard.press('Shift+Tab')
  await expectFocusRing(page, move)
  const before = (await front.boundingBox())!
  await page.keyboard.press('ArrowRight')
  await expect.poll(async () => (await front.boundingBox())!.x).toBe(before.x + 8)
  await grip.focus()
  await page.keyboard.press('Shift+ArrowDown')
  await expect.poll(async () => (await front.boundingBox())!.height).toBe(before.height + 8)
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expectFocusRing(page, grip)
  await front.getByRole('button', { name: 'Cerrar Cliente ficticio' }).click()
  await expect(page.getByRole('dialog', { name: 'Pedido 1042' })).toBeFocused()
})
