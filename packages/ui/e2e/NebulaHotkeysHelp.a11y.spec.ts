import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { openHotkeys } from './overlayOpeners'
import { VARIANTS } from './variants'

for (const variant of VARIANTS.NebulaHotkeysHelp) {
  for (const combo of buildMatrix()) {
    test(`@a11y nebulahotkeyshelp-${variant} ${combo.id} sin violaciones axe y con contraste suficiente`, async ({ page }) => {
      const help = await openHotkeys(page, variant)
      await applyCombo(page, combo)
      await help.evaluate((element) => element.setAttribute('id', 'atajos-auditados'))
      await expectDialogClean(page, help)
      await expectContrast(page, help.locator('h3'), 'texto', 1)
      if (variant === 'sin-atajos') await expectContrast(page, help.locator('.hotkeys-empty'), 'texto', 1)
      else {
        await expectContrast(page, help.locator('kbd'), 'texto', 5)
        await expectContrast(page, help.locator('.hotkeys-label'), 'texto', 2)
      }
      if (combo.motion === 'reduce') await expectNoTransitions(help)
    })
  }
}

test('@a11y nebulahotkeyshelp el foco entra, no sale con Tab y Escape lo devuelve', async ({ page }) => {
  const help = await openHotkeys(page, 'cerrado')
  const inside = () => help.evaluate((element) => element.contains(document.activeElement))
  await expect.poll(inside).toBe(true)
  for (let step = 0; step < 4; step += 1) {
    await page.keyboard.press('Tab')
    expect(await inside()).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(help).toHaveCount(0)
  await expect(page.getByTestId('story-root').getByRole('button', { name: 'Abrir' })).toBeFocused()
})
