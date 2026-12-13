import { expect, test } from '@playwright/test'
import { axeSuite } from './suites'
import { expectContrast, expectFillContrast, expectControlRings, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaslider'
const ESTADOS: readonly string[] = VARIANTS.NebulaSlider

axeSuite({ storyId: ID, variants: ESTADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de etiqueta, valor y rotulos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-marcas`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.sl-label'), 'texto', 1)
    await expectContrast(page, root.locator('.sl-value'), 'texto', 1)
    await expectContrast(page, root.locator('.sl-mark-label'), 'texto', 5)
  })

  test(`@a11y ${ID} Tab enfoca la perilla con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('[role=slider]'))
  })
}

test(`@a11y ${ID} las flechas, Home, End y PageUp mueven el valor`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const slider = root.locator('[role=slider]')
  await page.keyboard.press('Tab')
  await expect(slider).toHaveAttribute('aria-valuenow', '40')
  for (let index = 0; index < 3; index += 1) await page.keyboard.press('ArrowLeft')
  await expect(slider).toHaveAttribute('aria-valuenow', '37')
  await page.keyboard.press('PageUp')
  await expect(slider).toHaveAttribute('aria-valuenow', '47')
  await page.keyboard.press('End')
  await expect(slider).toHaveAttribute('aria-valuenow', '100')
  await page.keyboard.press('Home')
  await expect(slider).toHaveAttribute('aria-valuenow', '0')
  await expect(root.locator('.sl-value')).toHaveText('0')
})

test(`@a11y ${ID} el clic en la marca 75 muestra 75`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-marcas`)
  await root.locator('.sl-mark').nth(2).click()
  await expect(root.locator('[role=slider]')).toHaveAttribute('aria-valuenow', '50')
  await root.locator('.sl-mark').nth(3).click()
  await expect(root.locator('[role=slider]')).toHaveAttribute('aria-valuenow', '75')
  await expect(root.locator('.sl-value')).toHaveText('75')
})

test(`@a11y ${ID} arrastrar la perilla con el raton cambia el valor`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const slider = root.locator('[role=slider]')
  const box = (await slider.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2, { steps: 5 })
  await page.mouse.up()
  expect(Number(await slider.getAttribute('aria-valuenow'))).toBeGreaterThan(40)
})

test(`@a11y ${ID} el deslizador deshabilitado no recibe foco ni teclas`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('[role=slider]')).not.toBeFocused()
  await root
    .locator('[role=slider]')
    .focus({ timeout: 500 })
    .catch(() => undefined)
  await page.keyboard.press('ArrowRight')
  await expect(root.locator('[role=slider]')).toHaveAttribute('aria-valuenow', '40')
})

test(`@a11y ${ID} anuncia nombre, valor y rango`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  const slider = root.getByRole('slider', { name: 'Descuento' })
  await expect(slider).toHaveCount(1)
  await expect(slider).toHaveAttribute('aria-valuetext', '40 (de 0 a 100)')
  await expect(slider).toHaveAttribute('aria-valuemin', '0')
  await expect(slider).toHaveAttribute('aria-valuemax', '100')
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
    await expectControlRings(root.locator('.sl-rail'), 1, `nebulaslider riel ${combo.id}`)
    await expectControlRings(root.locator('.sl-thumb'), 1, `nebulaslider perilla ${combo.id}`)
    await expectFillContrast(root.locator('.sl-fill'), root, 1)
  })
}
