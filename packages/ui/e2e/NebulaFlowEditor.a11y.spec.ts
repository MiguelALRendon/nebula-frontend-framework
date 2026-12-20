import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { expectContrast, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { colors, expectRingOver, opaque, ratio } from './planningSupport'
import { FLOW, focusNode, nodes, openFlow, stateOf } from './editorSupport'
import { meetsContrast, type Rgb } from '../src/utils/quality/contrast'
import { VARIANTS } from './variants'

const WHITE: Rgb = [255, 255, 255]
const axe = (page: Page) =>
  new AxeBuilder({ page }).include('[data-testid="story-root"]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()

async function paint(locator: Locator, property: 'stroke' | 'color'): Promise<string> {
  return locator.evaluate((element, property) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    context.fillStyle = getComputedStyle(element).getPropertyValue(property)
    context.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
    return `rgba(${r}, ${g}, ${b}, ${a / 255})`
  }, property)
}

for (const variant of VARIANTS.NebulaFlowEditor) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${FLOW}-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      const root = await openFlow(page, variant)
      await applyCombo(page, combo)
      const results = await axe(page)
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      if (stateOf(variant) !== 'ready' || variant === 'vacio' || variant === 'muchas') return
      const board = opaque((await colors(root.locator('.canvas'))).background, WHITE)
      const node = opaque((await colors(nodes(root).first())).background, board)
      expect(node).toBeTruthy()
      const label = ratio(opaque(await paint(nodes(root).first(), 'color'), node), node)
      expect(meetsContrast(label, 'texto'), `texto del nodo ${label.toFixed(2)}`).toBe(true)
      const path = root.locator('.vue-flow__edge-path').first()
      if ((await path.count()) > 0) {
        const edge = ratio(opaque(await paint(path, 'stroke'), board), board)
        expect(meetsContrast(edge, 'icono'), `arista ${edge.toFixed(2)}`).toBe(true)
      }
      const icons = root.locator('.toolbar button:not([disabled]) .btn-icon')
      await expectContrast(page, icons, 'icono', await icons.count())
      if (combo.motion === 'reduce') await expectNoTransitions(nodes(root).first())
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y ${FLOW} anillo de foco del nodo, del lienzo y de las asas ${combo.id}`, async ({ page }) => {
    const root = await openFlow(page, 'con-nodos')
    await applyCombo(page, combo)
    const node = await focusNode(root, 0)
    await expectRingOver(node, root.locator('.canvas'))
    const board = opaque((await colors(root.locator('.canvas'))).background, WHITE)
    const handle = root.locator('.vue-flow__handle').first()
    const ring = opaque((await colors(handle)).ring, board)
    expect(meetsContrast(ratio(ring, board), 'icono'), 'asa').toBe(true)
  })
}

test(`@a11y ${FLOW} el panel del nodo elegido pasa axe y sus iconos tienen contraste`, async ({ page }) => {
  test.slow()
  const root = await openFlow(page, 'con-nodos')
  const node = await focusNode(root, 1)
  await node.press('Enter')
  await expect(root.locator('.panel')).toBeVisible()
  for (const combo of buildMatrix().filter((item) => item.motion === 'normal')) {
    await applyCombo(page, combo)
    const results = await axe(page)
    expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
    const icons = root.locator('.panel button .btn-icon')
    await expectContrast(page, icons, 'icono', await icons.count())
  }
})

test(`@a11y ${FLOW} los nodos se nombran y las acciones quedan en la región en vivo`, async ({ page }) => {
  const root = await openFlow(page, 'con-nodos')
  await expect(nodes(root).first()).toHaveAttribute('aria-label', 'Solicitud, 1 conexiones')
  await expect(nodes(root).first()).toHaveAttribute('aria-roledescription', 'nodo')
  const node = await focusNode(root, 1)
  await node.press('ArrowRight')
  await expect(root.locator('[aria-live="polite"]')).toHaveText('Revisión movido a 50, 180')
})

test(`@a11y ${FLOW} el movimiento reducido quita las transiciones de los nodos`, async ({ page }) => {
  const root = await openFlow(page, 'con-nodos')
  await applyCombo(
    page,
    buildMatrix().find((item) => item.motion === 'reduce')!,
  )
  await expectNoTransitions(nodes(root))
})
