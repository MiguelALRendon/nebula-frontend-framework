import { expect, test } from '@playwright/test'
import { expectContrast, expectFieldRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulafield'
const FIXTURE = 'campoconestado'
const ESTADOS: readonly string[] = VARIANTS.NebulaField
const FIELD = '.n-field'
const FIELD_LABEL = '.n-field-label'
const CONTROL = '.control'
const CONTROL_INPUT = `${CONTROL} input`
const FIXTURE_FIELDS = 3

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce' && item.density === 'comfortable')) {
  test(`@a11y NebulaField con exito o error separa el foco del reposo ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, FIXTURE, `${FIXTURE}-todos`)
    await applyCombo(page, combo)
    const fields = root.locator(FIELD)
    expect(await fields.count()).toBe(FIXTURE_FIELDS)
    for (let index = 0; index < FIXTURE_FIELDS; index += 1) {
      const control = fields.nth(index).locator(CONTROL)
      expect(await control.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('none')
      await page.keyboard.press('Tab')
      await expectFieldRing(page, control.locator('input, textarea'), control)
    }
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste del texto en comodo y compacto ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator(FIELD_LABEL), 'texto', 1)
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} Tab enfoca el control con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator(CONTROL_INPUT).first(), root.locator(CONTROL).first())
  })
}
