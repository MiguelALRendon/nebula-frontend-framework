import { expect, test } from '@playwright/test'
import { expectCircleFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const CASES = [
  { story: 'nebulapasswordinput', variant: 'oculta', selector: '.pw-eye', count: 1 },
  { story: 'nebulapasswordinput', variant: 'visible', selector: '.pw-eye', count: 1 },
  { story: 'nebulanumberinput', variant: 'reposo', selector: '.ni-btn', count: 2 },
  { story: 'nebulatimepicker', variant: 'con-valor', selector: '.tp-open', count: 1 },
  { story: 'nebulasearchinput', variant: 'con-texto', selector: '.si-clear', count: 1 },
  { story: 'nebulacombobox', variant: 'con-valor', selector: '.cb-clear', count: 1 },
  { story: 'nebulatreeselect', variant: 'con-valor', selector: '.ts-clear', count: 1 },
]

for (const combo of buildMatrix().filter((entry) => entry.motion === 'normal')) {
  for (const { story, variant, selector, count } of CASES) {
    test(`@a11y ${story}-${variant} anillo de foco de ${selector} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, story, `${story}-${variant}`)
      await applyCombo(page, combo)
      const buttons = root.locator(selector)
      await expect(buttons).toHaveCount(count)
      await page.keyboard.press('Tab')
      for (const button of await buttons.all()) {
        await button.evaluate((element) => (element as HTMLElement).focus({ focusVisible: true } as FocusOptions))
        await expectCircleFocusRing(page, button)
      }
    })
  }
}
