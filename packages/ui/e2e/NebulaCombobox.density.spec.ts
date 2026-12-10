import { expect, test } from '@playwright/test'
import { densityShrinksSuite, densitySuite, surfaceSuite } from './suites'
import { applyCombo, densityCombos, MIN_TOUCH_PX, openVariant, sizesOf } from './helpers'

const closed = ['reposo', 'con-valor', 'hover', 'presionado', 'foco', 'error', 'deshabilitado']

densitySuite({ storyId: 'nebulacombobox', variants: closed }, [{ selector: '.cb-input', count: 1 }])
densitySuite({ storyId: 'nebulacombobox', variants: ['con-valor'] }, [{ selector: '.cb-clear', count: 1 }])
densityShrinksSuite({ storyId: 'nebulacombobox', variants: closed }, 'reposo', '.cb-field')
surfaceSuite({ storyId: 'nebulacombobox', variants: ['abierto'], fieldSelector: '.cb-input' }, 'NebulaCombobox', [{ selector: '.cb-option', min: 6 }])

for (const combo of densityCombos()) {
  test(`@density nebulacombobox la fila «Crear» mide al menos ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, 'nebulacombobox', 'nebulacombobox-con-crear')
    await applyCombo(page, combo)
    await root.locator('.cb-input').click()
    await page.keyboard.type('nuevo')
    const sizes = await sizesOf(page.locator('.cb-create'))
    expect(sizes).toHaveLength(1)
    expect(sizes[0].height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
    expect(sizes[0].width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
  })

  test(`@density nebulacombobox el estado cargando mide al menos ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, 'nebulacombobox', 'nebulacombobox-cargando')
    await applyCombo(page, combo)
    await root.locator('.cb-input').click()
    const sizes = await sizesOf(page.locator('.cb-status'))
    expect(sizes.length).toBeGreaterThanOrEqual(1)
    for (const size of sizes) expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
  })
}
