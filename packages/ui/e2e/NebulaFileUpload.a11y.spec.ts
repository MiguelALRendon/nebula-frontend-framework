import { expect, test } from '@playwright/test'
import { axeSuite, ringSuite } from './suites'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulafileupload'
const VARIANTES: readonly string[] = VARIANTS.NebulaFileUpload

axeSuite({ storyId: ID, variants: VARIANTES })
ringSuite(ID, [
  {
    variant: 'lista',
    targets: [
      { selector: '.fu-zone', count: 1 },
      { selector: '.fu-choose', count: 1 },
      { selector: '.fu-action', count: 7 },
      { selector: '.fu-bar .prog', count: 1 },
    ],
  },
  { variant: 'sin-arrastre', targets: [{ selector: '.fu-choose', count: 1 }] },
])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste de zona, límites, filas y estados ${combo.id}`, async ({ page }) => {
    test.slow()
    const root = await openVariant(page, ID, `${ID}-lista`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.fu-drop'), 'texto', 1)
    await expectContrast(page, root.locator('.fu-choose-text'), 'texto', 1)
    await expectContrast(page, root.locator('.fu-limit'), 'texto', 3)
    await expectContrast(page, root.locator('.fu-zone-icon'), 'icono', 1)
    await expectContrast(page, root.locator('.fu-name'), 'texto', 4)
    await expectContrast(page, root.locator('.fu-size'), 'texto', 4)
    await expectContrast(page, root.locator('.fu-status span'), 'texto', 4)
    await expectContrast(page, root.locator('.fu-status .n-icon'), 'icono', 4)
    await expectContrast(page, root.locator('.fu-error'), 'texto', 1)
    await expectContrast(page, root.locator('.fu-percent'), 'texto', 1)
    await expectContrast(page, root.locator('.fu-action .n-icon'), 'icono', 7)
  })

  test(`@a11y ${ID} Tab enfoca elegir archivos con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.getByRole('button', { name: 'Elegir archivos' }))
  })
}

test(`@a11y ${ID} la zona tiene nombre, se describe por los límites y Enter abre el selector`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  const zone = root.getByRole('group', { name: 'Zona de carga de archivos' })
  await expect(zone).toHaveAttribute('aria-describedby', /\S+/)
  await zone.getByRole('button', { name: 'Elegir archivos' }).focus()
  await expect(zone.getByRole('button', { name: 'Elegir archivos' })).toBeFocused()
  const chooser = page.waitForEvent('filechooser')
  await page.keyboard.press('Enter')
  const dialog = await chooser
  expect(dialog.isMultiple()).toBe(true)
})

test(`@a11y ${ID} Espacio también abre el selector`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-sin-arrastre`)
  await root.getByRole('button', { name: 'Elegir archivos' }).focus()
  const chooser = page.waitForEvent('filechooser')
  await page.keyboard.press(' ')
  await chooser
})

test(`@a11y ${ID} cada botón de fila tiene nombre y la lista se anuncia`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-lista`)
  await expect(root.getByRole('list', { name: 'Archivos' })).toHaveAttribute('aria-live', 'polite')
  await expect(root.getByRole('button', { name: 'Reintentar respaldo.zip' })).toBeVisible()
  await expect(root.getByRole('progressbar', { name: 'Progreso de factura-noviembre.xml' })).toHaveAttribute('aria-valuenow', '50')
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-subiendo`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.fu-bar .fill'))
    await expectNoTransitions(root.locator('.fu-choose'))
  })
}
