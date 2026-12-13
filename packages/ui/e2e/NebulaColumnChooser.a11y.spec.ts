import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { axeSuite, ringSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulacolumnchooser'
const VARIANTES: readonly string[] = VARIANTS.NebulaColumnChooser

axeSuite({ storyId: ID, variants: VARIANTES })
ringSuite(ID, [{ variant: 'cuatro', targets: [{ selector: 'button.move:not(:disabled)', count: 6 }] }])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de titulo, nombres y asa ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cuatro`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.title'), 'texto', 1)
    await expectContrast(page, root.locator('.name'), 'texto', 4)
    await expectContrast(page, root.locator('.grip svg'), 'icono', 4)
  })
}

test(`@a11y ${ID} reordena con teclado, conserva el foco y lo anuncia`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cuatro`)
  const down = root.getByRole('button', { name: 'Bajar Cliente' })
  await root.getByRole('button', { name: 'Subir Cliente' }).focus()
  await page.keyboard.press('Tab')
  await expectFocusRing(page, down)
  await page.keyboard.press('Enter')
  await expectFocusRing(page, down)
  await expect(root.locator('.n-chooser [role=status]')).toHaveText('Columna Cliente en posición 3')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cuatro`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-chooser li, .n-chooser li *'))
  })
}
