import { expect, test, type Locator, type Page } from '@playwright/test'
import { ringSuite } from './suites'
import { axeSuite } from './suites'
import { expectContrast, expectDialogClean, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, settled } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulacombobox'
const CERRADOS = [...VARIANTS.NebulaCombobox]
const ABIERTOS = ['abierto', 'cargando', 'vacio', 'con-crear']
const pop = (page: Page) => page.locator('.cb-pop')

async function open(page: Page, variant: string, root: Locator) {
  await root.locator('.cb-input').click()
  if (variant === 'con-crear') await page.keyboard.type('nuevo')
  await expect(pop(page)).toBeVisible()
}

async function addAfter(page: Page, root: Locator): Promise<void> {
  await root.evaluate((element) => {
    const button = document.createElement('button')
    button.id = 'despues'
    button.textContent = 'Después'
    element.appendChild(button)
  })
}

axeSuite({ storyId: ID, variants: CERRADOS })

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} la lista abierta no tiene violaciones axe ${combo.id}`, async ({ page }) => {
    for (const variant of ABIERTOS) {
      const root = await openVariant(page, ID, `${ID}-${variant}`)
      await applyCombo(page, combo)
      await open(page, variant, root)
      await expectDialogClean(page, pop(page))
    }
  })

  test(`@a11y ${ID} contraste de etiqueta, texto, opciones, icono y estados ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-abierto`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.cb-label'), 'texto', 1)
    await expectContrast(page, root.locator('.cb-input'), 'texto', 1)
    await expectContrast(page, root.locator('.cb-lead'), 'icono', 1)
    await expectContrast(page, root.locator('.cb-chev'), 'icono', 1)
    await expectContrast(page, root.locator('.cb-clear .n-icon'), 'icono', 1)
    await root.locator('.cb-input').click()
    await page.keyboard.press('ArrowDown')
    await expect(page.locator('.cb-option.is-active')).toHaveCount(1)
    await expectContrast(page, page.locator('.cb-option.is-active .cb-text'), 'texto', 1)
    await expectContrast(page, page.locator('.cb-option:not(.is-active) .cb-text').first(), 'texto', 1)
    await expectContrast(page, page.locator('.cb-option .cb-hint').first(), 'texto', 1)
    await expectContrast(page, page.locator('.cb-option.is-selected .n-icon'), 'icono', 1)
  })

  test(`@a11y ${ID} contraste de la fila crear y de los estados de carga y error ${combo.id}`, async ({ page }) => {
    const crear = await openVariant(page, ID, `${ID}-con-crear`)
    await applyCombo(page, combo)
    await crear.locator('.cb-input').click()
    await page.keyboard.type('nuevo')
    await settled(pop(page))
    await expectContrast(page, page.locator('.cb-create .cb-text'), 'texto', 1)
    await expectContrast(page, page.locator('.cb-create .n-icon'), 'icono', 1)
    const cargando = await openVariant(page, ID, `${ID}-cargando`)
    await applyCombo(page, combo)
    await cargando.locator('.cb-input').click()
    await settled(pop(page))
    await expectContrast(page, page.locator('.cb-status.is-info span'), 'texto', 1)
    const vacio = await openVariant(page, ID, `${ID}-vacio`)
    await applyCombo(page, combo)
    await vacio.locator('.cb-input').click()
    await settled(pop(page))
    await expectContrast(page, page.locator('.cb-status'), 'texto', 1)
    const error = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, error.locator('.cb-note.is-error span'), 'texto', 1)
    await expectContrast(page, error.locator('.cb-note.is-error .n-icon'), 'icono', 1)
    await error.locator('.cb-input').click()
    await settled(pop(page))
    await expectContrast(page, page.locator('.cb-status.is-error span'), 'texto', 1)
    await expectContrast(page, page.locator('.cb-status.is-error .n-icon'), 'icono', 1)
  })

  test(`@a11y ${ID} Tab enfoca el campo con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-reposo`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, root.locator('.cb-input'), root.locator('.cb-field'))
  })
}

test(`@a11y ${ID} con teclado ArrowDown abre, Enter elige y el foco se queda en el campo`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  await expect(pop(page)).toBeVisible()
  await expect(root.locator('.cb-input')).toHaveAttribute('aria-expanded', 'true')
  const active = await root.locator('.cb-input').getAttribute('aria-activedescendant')
  await expect(page.locator(`[id="${active}"]`)).toHaveAttribute('role', 'option')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(pop(page)).toHaveCount(0)
  await expect(root.locator('.cb-input')).toHaveValue('Málaga')
  await expect(root.locator('.cb-input')).toBeFocused()
  await expect(root.getByTestId('event-log')).toContainText('update:mal')
})

test(`@a11y ${ID} Escape cierra la lista, restaura el texto y conserva el foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-valor`)
  await root.locator('.cb-input').click()
  await page.keyboard.type('zzz')
  await expect(pop(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(pop(page)).toHaveCount(0)
  await expect(root.locator('.cb-input')).toHaveValue('Madrid')
  await expect(root.locator('.cb-input')).toBeFocused()
})

test(`@a11y ${ID} Tab hacia el siguiente elemento de la pagina cierra la lista`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await addAfter(page, root)
  await root.locator('.cb-input').click()
  await expect(pop(page)).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.locator('#despues')).toBeFocused()
  await expect(pop(page)).toHaveCount(0)
})

test(`@a11y ${ID} Tab pasa al boton limpiar sin cerrar y el siguiente Tab cierra la lista`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-valor`)
  await addAfter(page, root)
  await root.locator('.cb-input').click()
  await expect(pop(page)).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(root.locator('.cb-clear')).toBeFocused()
  await expect(pop(page)).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.locator('#despues')).toBeFocused()
  await expect(pop(page)).toHaveCount(0)
})

test(`@a11y ${ID} Shift+Tab hacia atras tambien cierra la lista`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-reposo`)
  await root.locator('.cb-input').click()
  await expect(pop(page)).toBeVisible()
  await page.keyboard.press('Shift+Tab')
  await expect(pop(page)).toHaveCount(0)
})

test(`@a11y ${ID} mover el foco por codigo fuera del campo cierra la lista`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-abierto`)
  await root.locator('.cb-input').click()
  await expect(pop(page)).toBeVisible()
  await page.evaluate(() => {
    const outside = document.createElement('button')
    outside.id = 'afuera'
    document.body.appendChild(outside)
    outside.focus()
  })
  await expect(pop(page)).toHaveCount(0)
})

test(`@a11y ${ID} un clic fuera cierra la lista y uno en una opcion la elige`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-abierto`)
  await root.locator('.cb-input').click()
  await page.locator('.cb-option', { hasText: 'Lima' }).click()
  await expect(pop(page)).toHaveCount(0)
  await expect(root.locator('.cb-input')).toHaveValue('Lima')
  await root.locator('.cb-input').click()
  await expect(pop(page)).toBeVisible()
  await page.mouse.click(5, 5)
  await expect(pop(page)).toHaveCount(0)
})

test(`@a11y ${ID} escribir un texto sin coincidencia ofrece crear y Enter avisa con el evento`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-con-crear`)
  await root.locator('.cb-input').click()
  await page.keyboard.type('nuevo')
  await expect(page.locator('.cb-create')).toContainText('Crear «nuevo»')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  await expect(root.getByTestId('event-log')).toContainText('create:nuevo')
  await expect(pop(page)).toHaveCount(0)
})

test(`@a11y ${ID} el campo deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(root.locator('.cb-input')).not.toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-valor`)
    await applyCombo(page, combo)
    await expectNoTransitions(root.locator('.cb-chev'))
    await expectNoTransitions(root.locator('.cb-clear'))
    await root.locator('.cb-input').click()
    await expectNoTransitions(pop(page))
  })
}
ringSuite('nebulacombobox', [
  {
    variant: 'con-valor',
    targets: [
      { selector: '.cb-field', count: 1 },
      { selector: '.cb-clear', count: 1 },
    ],
  },
  { variant: 'abierto', open: '.cb-input', keys: ['ArrowDown'], targets: [{ selector: '.cb-option.is-active', count: 1 }] },
])
