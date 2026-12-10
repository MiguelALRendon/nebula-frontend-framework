import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectFillContrast, expectControlRings, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const ID = 'nebularangeslider'
const VARIANTS = ['reposo', 'hover', 'presionado', 'foco', 'deshabilitado', 'con-marcas', 'separacion-minima']

axeSuite({ storyId: ID, variants: VARIANTS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, valor y rotulos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-marcas`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.sl-label'), 'texto', 1)
    await expectContrast(page, root.locator('.sl-value'), 'texto', 1)
    await expectContrast(page, root.locator('.sl-mark-label'), 'texto', 5)
  })

  test(`@a11y ${ID} Tab enfoca primero la minima y luego la maxima con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    const thumbs = root.locator('[role=slider]')
    await page.keyboard.press('Tab')
    await expectFocusRing(page, thumbs.nth(0))
    await page.keyboard.press('Tab')
    await expectFocusRing(page, thumbs.nth(1))
  })
}

test(`@a11y ${ID} las flechas mueven cada perilla y la minima nunca pasa a la maxima`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-separacion-minima`)
  const thumbs = root.locator('[role=slider]')
  await page.keyboard.press('Tab')
  await page.keyboard.press('End')
  await expect(thumbs.nth(0)).toHaveAttribute('aria-valuenow', '400')
  await page.keyboard.press('ArrowRight')
  await expect(thumbs.nth(0)).toHaveAttribute('aria-valuenow', '400')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Home')
  await expect(thumbs.nth(1)).toHaveAttribute('aria-valuenow', '500')
  await page.keyboard.press('End')
  await expect(thumbs.nth(1)).toHaveAttribute('aria-valuenow', '1000')
})

test(`@a11y ${ID} arrastrar la perilla maxima por debajo de la minima la deja en minima mas la separacion`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-separacion-minima`)
  const thumbs = root.locator('[role=slider]')
  const high = (await thumbs.nth(1).boundingBox())!
  const low = (await thumbs.nth(0).boundingBox())!
  await page.mouse.move(high.x + high.width / 2, high.y + high.height / 2)
  await page.mouse.down()
  await page.mouse.move(low.x - 40, low.y + low.height / 2, { steps: 8 })
  await page.mouse.up()
  await expect(thumbs.nth(0)).toHaveAttribute('aria-valuenow', '400')
  await expect(thumbs.nth(1)).toHaveAttribute('aria-valuenow', '500')
})

test(`@a11y ${ID} anuncia minimo y maximo con nombre, valor y rango`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const low = root.getByRole('slider', { name: 'Precio: mínimo' })
  const high = root.getByRole('slider', { name: 'Precio: máximo' })
  await expect(low).toHaveCount(1)
  await expect(high).toHaveCount(1)
  await expect(low).toHaveAttribute('aria-valuetext', '200 (de 0 a 1,000)')
  await expect(high).toHaveAttribute('aria-valuetext', '700 (de 0 a 1,000)')
  await expect(low).toHaveAttribute('aria-valuemax', '700')
  await expect(high).toHaveAttribute('aria-valuemin', '200')
})

test(`@a11y ${ID} el rango deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('[role=slider]').nth(0)).not.toBeFocused()
  await expect(root.locator('[role=slider]').nth(1)).not.toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.sl-thumb'))
  })
}

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el contorno de los controles se distingue del fondo con 3:1 ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await expectControlRings(root.locator('.sl-rail'), 1, `nebularangeslider riel ${combo.id}`)
    await expectControlRings(root.locator('.sl-thumb'), 2, `nebularangeslider perillas ${combo.id}`)
    await expectFillContrast(root.locator('.sl-fill'), root, 1)
  })
}
