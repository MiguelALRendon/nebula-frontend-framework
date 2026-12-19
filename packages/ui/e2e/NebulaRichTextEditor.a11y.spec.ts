import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectContrast, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { colors, expectRingOver, opaque, ratio } from './planningSupport'
import { openLinkRow, openRich, RICH, stateOf } from './editorSupport'
import { meetsContrast, type Rgb } from '../src/utils/quality/contrast'
import { VARIANTS } from './variants'

const WHITE: Rgb = [255, 255, 255]
const axe = (page: import('@playwright/test').Page) =>
  new AxeBuilder({ page }).include('[data-testid="story-root"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()

for (const variant of VARIANTS.NebulaRichTextEditor) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${RICH}-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      const root = await openRich(page, variant)
      await applyCombo(page, combo)
      const results = await axe(page)
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      if (stateOf(variant) !== 'ready' || variant === 'deshabilitado') return
      await expectContrast(page, root.locator('.ProseMirror > :first-child'), 'texto', 1)
      const links = root.locator('.ProseMirror a')
      await expectContrast(page, links, 'texto', await links.count())
      const icons = root.locator('.toolbar button:not([disabled]) .btn-icon')
      await expectContrast(page, icons, 'icono', await icons.count())
      if (combo.motion === 'reduce') await expectNoTransitions(root.locator('.toolbar button').first())
    })
  }
}

test(`@a11y ${RICH} el marcador y el contenido deshabilitado conservan el contraste`, async ({ page }) => {
  const root = await openRich(page, 'vacio')
  for (const combo of buildMatrix().filter((item) => item.motion === 'normal')) {
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.placeholder'), 'texto', 1)
  }
})

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y ${RICH} anillo de foco del contenido y del botón ${combo.id}`, async ({ page }) => {
    const root = await openRich(page, 'con-contenido')
    await applyCombo(page, combo)
    const surface = root.locator('.surface')
    await root.locator('.ProseMirror').focus()
    const ring = await surface.evaluate((element) => {
      const style = getComputedStyle(element)
      return { style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth), color: style.outlineColor }
    })
    expect(ring.style).toBe('solid')
    expect(ring.width).toBeGreaterThanOrEqual(2)
    const board = opaque((await colors(root)).background, WHITE)
    const page_ = opaque((await colors(surface)).background, board)
    const measured = ratio(opaque(ring.color, board), board)
    expect(meetsContrast(measured, 'foco'), `anillo del contenido ${measured.toFixed(2)}`).toBe(true)
    expect(page_).toBeTruthy()
    const bold = root.getByRole('button', { name: 'Negrita' })
    await bold.focus()
    await expectRingOver(bold, root)
  })
}

test(`@a11y ${RICH} la fila de enlace pasa axe y el error se anuncia`, async ({ page }) => {
  const root = await openRich(page, 'error-enlace')
  for (const combo of buildMatrix().filter((item) => item.motion === 'normal')) {
    await applyCombo(page, combo)
    if ((await root.locator('.link-row').count()) === 0) await openLinkRow(root)
    await root.locator('.link-row').getByRole('textbox').fill('javascript:alert(1)')
    await root.locator('.link-row').getByRole('button', { name: 'Aplicar' }).click()
    await expect(root.locator('.link-row').getByText('Solo se admiten direcciones http, https y mailto')).toBeVisible()
    const results = await axe(page)
    expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
  }
})

test(`@a11y ${RICH} el movimiento reducido quita las transiciones de la barra`, async ({ page }) => {
  const root = await openRich(page, 'con-contenido')
  await applyCombo(
    page,
    buildMatrix().find((item) => item.motion === 'reduce')!,
  )
  await expectNoTransitions(root.locator('.toolbar button'))
})
