import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { openPalette, PALETTE } from './interactiveSupport'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaCommandPalette) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${PALETTE}-${variant} ${combo.id} sin violaciones axe y con contraste suficiente`, async ({ page }) => {
      const dialog = await openPalette(page, variant)
      await applyCombo(page, combo)
      await dialog.evaluate((element) => element.setAttribute('id', 'paleta-auditada'))
      await expectDialogClean(page, dialog)
      if (variant === 'sin-resultados') await expectContrast(page, dialog.locator('.empty'), 'texto', 1)
      else {
        await expectContrast(page, dialog.locator('.option .label').first(), 'texto', 1)
        await expectContrast(page, dialog.locator('.option .kind').first(), 'texto', 1)
        await expectContrast(page, dialog.locator('.option svg').first(), 'icono', 1)
      }
      if (combo.motion === 'reduce') await expectNoTransitions(dialog)
      await dialog.getByRole('combobox').fill('in')
      await expectContrast(page, dialog.locator('input'), 'texto', 1)
    })
  }
}

test(`@a11y ${PALETTE} el foco entra en el campo, no sale con Tab y Escape lo devuelve`, async ({ page }) => {
  const dialog = await openPalette(page, 'cerrada')
  await expect(dialog.getByRole('combobox')).toBeFocused()
  for (let step = 0; step < 4; step += 1) {
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(page.getByTestId('story-root').getByRole('button', { name: 'Abrir' })).toBeFocused()
})

test(`@a11y ${PALETTE} el campo mantiene un anillo visible y el resultado activo se anuncia por aria-activedescendant`, async ({ page }) => {
  const dialog = await openPalette(page, 'abierta')
  const field = dialog.getByRole('combobox')
  await expect(field).toHaveAttribute('aria-activedescendant', /.+/)
  const first = await field.getAttribute('aria-activedescendant')
  await page.keyboard.press('ArrowDown')
  expect(await field.getAttribute('aria-activedescendant')).not.toBe(first)
  const selected = dialog.locator('[role="option"][aria-selected="true"]')
  await expect(selected).toHaveCount(1)
  await expect(selected).toHaveAttribute('id', (await field.getAttribute('aria-activedescendant'))!)
  expect(await dialog.locator('[role="status"][aria-live="polite"]').count()).toBe(1)
})
