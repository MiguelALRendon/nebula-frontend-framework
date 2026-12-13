import { expect, test, type Locator, type Page } from '@playwright/test'
import { axeSuite, ringSuite } from './suites'
import { expectContrast, expectDialogClean, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulamultiselect'
const CERRADOS = [...VARIANTS.NebulaMultiSelect]
const pop = (page: Page) => page.locator('.ms-pop')

async function addAfter(root: Locator): Promise<void> {
  await root.evaluate((element) => {
    const button = document.createElement('button')
    button.id = 'despues'
    button.textContent = 'Después'
    element.appendChild(button)
  })
}

axeSuite({ storyId: ID, variants: CERRADOS })
ringSuite(ID, [
  {
    variant: 'con-etiquetas',
    targets: [
      { selector: '.ms-field', count: 1 },
      { selector: '.tag-chip', count: 2 },
    ],
  },
  { variant: 'abierto', open: '.ms-input', keys: ['ArrowDown'], targets: [{ selector: '.ms-option.is-active', count: 1 }] },
])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} la lista abierta no tiene violaciones axe ${combo.id}`, async ({ page }) => {
    for (const variant of ['abierto', 'sin-resultados']) {
      const root = await openVariant(page, ID, `${ID}-${variant}`)
      await applyCombo(page, combo)
      await root.locator('.ms-input').click()
      if (variant === 'sin-resultados') await page.keyboard.type('zzz')
      await expect(pop(page)).toBeVisible()
      await expectDialogClean(page, pop(page))
    }
  })

  test(`@a11y ${ID} contraste de etiqueta, contador, etiquetas, opciones e iconos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-abierto`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.ms-label'), 'texto', 1)
    await expectContrast(page, root.locator('.ms-count'), 'texto', 1)
    await expectContrast(page, root.locator('.tag-chip-text'), 'texto', 1)
    await expectContrast(page, root.locator('.tag-chip-remove .n-icon'), 'icono', 1)
    await expectContrast(page, root.locator('.ms-chev'), 'icono', 1)
    await root.locator('.ms-input').click()
    await page.keyboard.press('ArrowDown')
    await expectContrast(page, page.locator('.ms-option.is-active .ms-text'), 'texto', 1)
    await expectContrast(page, page.locator('.ms-option.is-selected .n-icon'), 'icono', 1)
    const error = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, error.locator('.ms-note.is-error span'), 'texto', 1)
    await expectContrast(page, error.locator('.ms-note.is-error .n-icon'), 'icono', 1)
    const maximo = await openVariant(page, ID, `${ID}-maximo`)
    await applyCombo(page, combo)
    await expectContrast(page, maximo.locator('.ms-note'), 'texto', 1)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.ms-input'), root.locator('.ms-field'))
  })
}

test(`@a11y ${ID} con teclado se eligen dos opciones sin cerrar la lista`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(pop(page)).toBeVisible()
  await expect(root.locator('.tag-chip-text')).toHaveText(['Álvaro Ruiz', 'María López'])
  await page.keyboard.press('Escape')
  await expect(pop(page)).toHaveCount(0)
  await expect(root.locator('.ms-input')).toBeFocused()
})

test(`@a11y ${ID} las etiquetas se recorren con flechas y se quitan con Supr`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-etiquetas`)
  await root.locator('.ms-input').focus()
  await page.keyboard.press('ArrowLeft')
  await expect(root.getByRole('button', { name: 'Quitar María López' })).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(root.getByRole('button', { name: 'Quitar Álvaro Ruiz' })).toBeFocused()
  await page.keyboard.press('Delete')
  await expect(root.locator('.tag-chip-text')).toHaveText(['María López'])
  await expect(root.locator('.ms-input')).toBeFocused()
  await page.keyboard.press('Backspace')
  await expect(root.locator('.tag-chip')).toHaveCount(0)
})

test(`@a11y ${ID} Tab hacia el siguiente elemento cierra la lista y Tab a una etiqueta no`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-etiquetas`)
  await addAfter(root)
  await root.locator('.ms-input').click()
  await expect(pop(page)).toBeVisible()
  await page.keyboard.press('Shift+Tab')
  await expect(root.getByRole('button', { name: 'Quitar María López' })).toBeFocused()
  await expect(pop(page)).toBeVisible()
  await root.locator('.ms-input').focus()
  await page.keyboard.press('Tab')
  await expect(page.locator('#despues')).toBeFocused()
  await expect(pop(page)).toHaveCount(0)
})

test(`@a11y ${ID} mover el foco por codigo fuera cierra y un clic fuera tambien`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-vacio`)
  await addAfter(root)
  await root.locator('.ms-input').click()
  await expect(pop(page)).toBeVisible()
  await page.locator('#despues').evaluate((element) => (element as HTMLElement).focus())
  await expect(pop(page)).toHaveCount(0)
  await root.locator('.ms-input').click()
  await expect(pop(page)).toBeVisible()
  await page.mouse.click(5, 5)
  await expect(pop(page)).toHaveCount(0)
})

test(`@a11y ${ID} con el maximo las opciones restantes quedan deshabilitadas`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-maximo`)
  await expect(root.locator('.tag-chip')).toHaveCount(2)
  await root.locator('.ms-input').focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.ms-option', { hasText: 'Mateo Díaz' })).toHaveAttribute('aria-disabled', 'true')
  await page.locator('.ms-option', { hasText: 'Mateo Díaz' }).click({ force: true })
  await expect(root.locator('.tag-chip')).toHaveCount(2)
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('.ms-input')).not.toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-etiquetas`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.ms-chev'))
    await expectNoTransitions(root.locator('.tag-chip-remove'))
  })
}
