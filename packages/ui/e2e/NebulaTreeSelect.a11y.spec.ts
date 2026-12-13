import { expect, test } from '@playwright/test'
import { expectContrast, expectDialogClean, expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant, settled } from './helpers'
import { axeSuite, ringSuite } from './suites'
import { VARIANTS } from './variants'

const ID = 'nebulatreeselect'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaTreeSelect })
ringSuite(ID, [{ variant: 'con-valor', targets: [{ selector: '.ts-field, .ts-clear', count: 2 }] }])

for (const combo of buildMatrix()) {
  test(`@a11y ${ID} contraste del campo y del panel abierto ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-con-valor`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.ts-value'), 'texto', 1)
    await expectContrast(page, root.locator('.ts-field svg, .ts-clear svg'), 'icono', 2)
    await root.getByRole('combobox').click()
    const pop = page.locator('.ts-pop')
    await settled(pop)
    await pop.evaluate((element) => element.setAttribute('id', 'arbol-auditado'))
    await expectDialogClean(page, pop)
    await expectContrast(page, pop.locator('[aria-selected="true"] .tree-content'), 'texto', 1)
  })
}

test(`@a11y ${ID} teclado abre, elige y devuelve el foco`, async ({ page }) => {
  const root = await openVariant(page, ID, `${ID}-cerrado`)
  const field = root.getByRole('combobox', { name: 'Cuenta' })
  await page.keyboard.press('Tab')
  await expectFocusRing(page, field)
  await page.keyboard.press('ArrowDown')
  await expectFocusRing(page, page.getByRole('treeitem', { name: 'Activo', exact: true }))
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('tree')).toHaveCount(0)
  await expect(field).toContainText('Caja')
  await expect(field).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('treeitem', { name: 'Caja' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('tree')).toHaveCount(0)
  await expect(field).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('tree')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('tree')).toHaveCount(0)
})
