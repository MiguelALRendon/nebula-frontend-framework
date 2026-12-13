import { expect, test, type Page } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { axeSuite, ringSuite } from './suites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaquerybuilder'
const VARIANTES: readonly string[] = VARIANTS.NebulaQueryBuilder

axeSuite({ storyId: ID, variants: VARIANTES })
ringSuite(ID, [{ variant: 'plana', targets: [{ selector: 'button.remove, button.add-condition, button.add-group, .combinator', count: 5 }] }])

async function openPanel(page: Page, variant: string) {
  const root = await openVariant(page, ID, `${ID}-${variant}`)
  await root.getByRole('button', { name: 'Editar consulta' }).click()
  const panel = page.getByRole('dialog', { name: 'Editar consulta' })
  await expect(panel).toBeVisible()
  return panel
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiquetas e iconos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-plana`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.n-field-label'), 'texto', 6)
    await expectContrast(page, root.locator('button.remove svg'), 'icono', 2)
  })

  test(`@a11y ${ID} panel sin violaciones axe ${combo.id}`, async ({ page }) => {
    const panel = await openPanel(page, 'contenedor')
    await applyCombo(page, combo)
    await panel.evaluate((element) => {
      element.id = 'query-panel'
      return Promise.allSettled(element.getAnimations({ subtree: true }).map((animation) => animation.finished))
    })
    await expectDialogClean(page, panel)
  })
}

test(`@a11y ${ID} quita una condicion con teclado y el foco pasa a la siguiente`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-plana`)
  const remove = root.getByRole('button', { name: 'Quitar condición 1.1' })
  await remove.focus()
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Tab')
  await expectFocusRing(page, remove)
  await page.keyboard.press('Enter')
  await expect(root.locator('.subject .control')).toBeFocused()
})

test(`@a11y ${ID} el foco queda dentro del panel`, async ({ page }) => {
  const panel = await openPanel(page, 'contenedor')
  for (let step = 0; step < 20; step += 1) {
    await page.keyboard.press('Tab')
    expect(await panel.evaluate((element) => element.contains(document.activeElement))).toBe(true)
  }
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-plana`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.n-query .remove, .n-query .add-condition'))
  })
}
