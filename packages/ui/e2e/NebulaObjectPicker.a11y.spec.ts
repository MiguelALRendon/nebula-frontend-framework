import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { expectFocusRing } from './a11y-checks'
import { VARIANTS } from './variants'

const ID = 'nebulaobjectpicker'
const ESTADOS: readonly string[] = VARIANTS.NebulaObjectPicker

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} Tab enfoca el control con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-valor`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('.control > button').first())
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} sin valor, el botón de elegir muestra el anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('.control > button').first())
  })
}

for (const variant of ['deshabilitado', 'deshabilitado-con-valor']) {
  test(`@a11y ${ID} ${variant} no abre la ventana ni recibe foco`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-${variant}`)
    const choose = root.locator('.control > button').first()
    await expect(choose).toBeDisabled()
    await expect(root.locator('.chip button')).toHaveCount(variant === 'deshabilitado' ? 0 : 1)
    for (const remove of await root.locator('.chip button').all()) await expect(remove).toBeDisabled()
    await page.keyboard.press('Tab')
    await expect(choose).not.toBeFocused()
    await choose.click({ force: true })
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
}
