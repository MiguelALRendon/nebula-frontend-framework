import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectContrast, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { BOARD, openBoard } from './interactiveSupport'
import { expectRingOver } from './planningSupport'
import { VARIANTS } from './variants'

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

for (const variant of VARIANTS.NebulaWidgetBoard) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${BOARD}-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      const root = await openBoard(page, variant)
      await applyCombo(page, combo)
      const results = await new AxeBuilder({ page }).include('[data-testid="story-root"]').withTags(AXE_TAGS).analyze()
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      if (variant === 'vacio') return
      await expectContrast(page, root.locator('.title').first(), 'texto', 1)
      await expectContrast(page, root.locator('.sample').first(), 'texto', 1)
      if (variant === 'edicion') {
        await expectContrast(page, root.locator('.hint'), 'texto', 1)
        await expectContrast(page, root.locator('[data-widget="ventas"] .tools svg').first(), 'icono', 1)
      }
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y ${BOARD} anillo de foco del widget y de sus botones en edición ${combo.id}`, async ({ page }) => {
    const root = await openBoard(page, 'edicion')
    await applyCombo(page, combo)
    const widget = root.locator('[data-widget="ventas"]')
    await widget.focus()
    await expectRingOver(widget, root)
    await page.keyboard.press('Tab')
    await expect(widget.locator('.tools button').first()).toBeFocused()
  })
}

test(`@a11y ${BOARD} con movimiento reducido el widget arrastrado no se anima`, async ({ page }) => {
  const root = await openBoard(page, 'edicion')
  await applyCombo(page, { id: 'light-comfortable-reduce', theme: 'light', density: 'comfortable', motion: 'reduce' })
  await expectNoTransitions(root.locator('.widget'))
})

test(`@a11y ${BOARD} los controles de un widget tienen nombre accesible y la región en vivo existe`, async ({ page }) => {
  const root = await openBoard(page, 'edicion')
  const names = await root.locator('[data-widget="ventas"] .tools button').evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label')))
  expect(names.every((name) => !!name && name.includes('Ventas'))).toBe(true)
  await expect(root.locator('[role="status"][aria-live="polite"]')).toHaveCount(1)
})
