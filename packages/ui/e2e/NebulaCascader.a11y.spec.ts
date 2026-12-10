import { expect, test, type Locator, type Page } from '@playwright/test'
import { axeSuite, ringSuite } from './suites'
import { expectContrast, expectDialogClean, expectFieldRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, dialogFor, openVariant } from './helpers'

const ID = 'nebulacascader'
const CERRADOS = ['cerrado', 'hover', 'presionado', 'foco', 'con-ruta', 'error', 'deshabilitado']
const field = (root: Locator) => root.locator('button.cs-field')

async function opened(page: Page, variant: string): Promise<{ root: Locator; dialog: Locator }> {
  const root = await openVariant(page, ID, `${ID}-${variant}`)
  await field(root).click()
  const dialog = await dialogFor(field(root))
  await expect(dialog).toBeVisible()
  return { root, dialog }
}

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
  { variant: 'con-ruta', targets: [{ selector: '.cs-field', count: 1 }] },
  { variant: 'abierto-ruta', open: 'button.cs-field', targets: [{ selector: '.cs-node.is-open, .cs-node.is-selected', count: 3 }] },
])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} el panel abierto no tiene violaciones axe ${combo.id}`, async ({ page }) => {
    for (const variant of ['abierto', 'abierto-ruta', 'vacio']) {
      const root = await openVariant(page, ID, `${ID}-${variant}`)
      await applyCombo(page, combo)
      await field(root).click()
      const dialog = await dialogFor(field(root))
      await expect(dialog).toBeVisible()
      await expectDialogClean(page, dialog)
    }
  })

  test(`@a11y ${ID} contraste del valor, nodos, iconos y error ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-abierto-ruta`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.cs-label'), 'texto', 1)
    await expectContrast(page, root.locator('.cs-value'), 'texto', 1)
    await expectContrast(page, root.locator('.cs-chev'), 'icono', 1)
    await field(root).click()
    const dialog = await dialogFor(field(root))
    await expectContrast(page, dialog.locator('.cs-node.is-selected .cs-text'), 'texto', 3)
    await expectContrast(page, dialog.locator('.cs-node:not(.is-open):not(.is-selected):not(.is-off) .cs-text').first(), 'texto', 1)
    await expectContrast(page, dialog.locator('.cs-node.is-open .n-icon'), 'icono', 2)
    const error = await openVariant(page, ID, `${ID}-error`)
    await applyCombo(page, combo)
    await expectContrast(page, error.locator('.cs-note span'), 'texto', 1)
    await expectContrast(page, error.locator('.cs-note .n-icon'), 'icono', 1)
  })

  test(`@a11y ${ID} Tab enfoca el disparador con anillo visible ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-cerrado`)
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFieldRing(page, field(root), field(root))
  })
}

test(`@a11y ${ID} solo con teclado: abrir, entrar con derecha y elegir con Enter`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowDown')
  const dialog = await dialogFor(field(root))
  await expect(dialog.getByRole('treeitem', { name: 'México' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByRole('treeitem', { name: 'Jalisco' })).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(dialog).toHaveCount(0)
  await expect(root.locator('.cs-value')).toHaveText('México / Jalisco / Zapopan')
  await expect(field(root)).toBeFocused()
})

test(`@a11y ${ID} izquierda regresa al nivel anterior y Escape cierra con foco al disparador`, async ({ page }) => {
  const { root, dialog } = await opened(page, 'abierto-ruta')
  await expect(dialog.getByRole('treeitem', { name: 'Guadalajara' })).toBeFocused()
  await page.keyboard.press('ArrowLeft')
  await expect(dialog.getByRole('treeitem', { name: 'Jalisco' })).toBeFocused()
  await expect(dialog.getByRole('tree')).toHaveCount(2)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(field(root)).toBeFocused()
})

test(`@a11y ${ID} Tab fuera del panel lo cierra y devuelve el foco al disparador`, async ({ page }) => {
  const { root, dialog } = await opened(page, 'abierto')
  await addAfter(root)
  await page.keyboard.press('Tab')
  await expect(dialog).toHaveCount(0)
  await expect(field(root)).toBeFocused()
})

test(`@a11y ${ID} Shift+Tab desde el panel tambien cierra`, async ({ page }) => {
  const { dialog } = await opened(page, 'abierto')
  await page.keyboard.press('Shift+Tab')
  await expect(dialog).toHaveCount(0)
})

test(`@a11y ${ID} mover el foco por codigo fuera cierra y un clic fuera tambien`, async ({ page }) => {
  const { root, dialog } = await opened(page, 'abierto')
  await addAfter(root)
  await page.locator('#despues').evaluate((element) => (element as HTMLElement).focus())
  await expect(dialog).toHaveCount(0)
  await field(root).click()
  await expect(await dialogFor(field(root))).toBeVisible()
  await page.mouse.click(5, 5)
  await expect(page.locator('[role=dialog]')).toHaveCount(0)
})

test(`@a11y ${ID} un nodo deshabilitado no responde`, async ({ page }) => {
  const { dialog } = await opened(page, 'abierto')
  await dialog.getByRole('treeitem', { name: 'México' }).click()
  await expect(dialog.getByRole('treeitem', { name: 'Sonora' })).toHaveAttribute('aria-disabled', 'true')
  await dialog.getByRole('treeitem', { name: 'Sonora' }).click({ force: true })
  await expect(dialog.getByRole('tree')).toHaveCount(2)
})

test(`@a11y ${ID} el disparador deshabilitado no recibe foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-deshabilitado`)
  await page.keyboard.press('Tab')
  await expect(field(root)).not.toBeFocused()
})

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido sin transiciones ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-ruta`)
    await applyCombo(page, combo)
    await expectNoTransitions(field(root))
    await expectNoTransitions(root.locator('.cs-chev'))
  })
}
