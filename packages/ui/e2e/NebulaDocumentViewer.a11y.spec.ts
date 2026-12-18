import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { textOverflowSuite } from './indicatorSuites'
import { narrowSuite } from './feedbackSuites'
import { openViewer, VIEWER, waitForPaint } from './viewerSupport'
import { VARIANTS } from './variants'

const SETTLED: Record<string, 'loading' | 'error' | 'ready'> = { cargando: 'loading', error: 'error' }
const stateOf = (variant: string) => SETTLED[variant] ?? 'ready'

for (const variant of VARIANTS.NebulaDocumentViewer) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${VIEWER}-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      const root = await openViewer(page, variant, stateOf(variant))
      await applyCombo(page, combo)
      const results = await new AxeBuilder({ page })
        .include('[data-testid="story-root"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      expect(results.incomplete.filter((item) => item.id === 'color-contrast').flatMap((item) => item.nodes.map((node) => node.target.join(' ')))).toEqual([])
      if (stateOf(variant) === 'ready') {
        await expectContrast(page, root.locator('.status'), 'texto', 1)
        const enabled = root.locator('.toolbar button:enabled .btn-icon')
        await expectContrast(page, enabled, 'icono', await enabled.count())
      }
      if (variant === 'error') await expectContrast(page, root.locator('.alert .text, .body').first(), 'texto', 1)
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y ${VIEWER} anillos de foco de la región y de los botones ${combo.id}`, async ({ page }) => {
    const root = await openViewer(page, 'intermedia')
    await applyCombo(page, combo)
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('.viewer'))
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('.toolbar button').first())
    await page.keyboard.press('Tab')
    await expectFocusRing(page, root.locator('.toolbar button').nth(1))
  })
}

test(`@a11y ${VIEWER} el texto de la página está en un contenedor solo para lectores y se anuncia el cambio`, async ({ page }) => {
  const root = await openViewer(page, 'pagina-1')
  await waitForPaint(page)
  const group = root.locator('[role="group"].sr-only')
  await expect(group).toContainText('Informe de ejemplo')
  await expect(root.locator('canvas')).toHaveAttribute('role', 'img')
  await expect(root.locator('canvas')).toHaveAttribute('aria-label', 'Página 1 de 3')
  await expect(root.locator('.status')).toHaveAttribute('aria-live', 'polite')
  await root.getByRole('button', { name: 'Página siguiente' }).click()
  await expect(group).toContainText('Avance del proyecto')
  await expect(root.locator('.status')).toHaveText('Página 2 de 3')
})

narrowSuite({ storyId: VIEWER, variants: ['pagina-1', 'error'] })
textOverflowSuite({ storyId: VIEWER, variants: ['error'] })
