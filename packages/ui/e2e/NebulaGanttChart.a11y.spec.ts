import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator } from '@playwright/test'
import { expectContrast, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix } from './helpers'
import { bars, GANTT, openGantt, selectBar, stateOf } from './ganttSupport'
import { compositeOver, contrastRatio, meetsContrast, parseRgb, type Rgb } from '../src/utils/quality/contrast'
import { VARIANTS } from './variants'

const rgb = (css: string): ReturnType<typeof parseRgb> & object => {
  const parsed = parseRgb(css)
  expect(parsed, css).not.toBeNull()
  return parsed!
}
const opaque = (css: string, under: Rgb): Rgb => compositeOver(rgb(css), under)

async function paints(root: Locator) {
  return root.evaluate((element) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    const normalize = (css: string): string => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = css
      context.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
      return `rgba(${r}, ${g}, ${b}, ${a / 255})`
    }
    const read = (selector: string, property: string) => {
      const target = element.querySelector(selector)
      return target ? normalize(getComputedStyle(target).getPropertyValue(property)) : ''
    }
    return {
      board: read('.board', 'background-color'),
      bar: read('.bar-wrapper .bar', 'fill'),
      barStroke: read('.bar-wrapper .bar', 'stroke'),
      progress: read('.bar-progress', 'fill'),
      label: read('.bar-label', 'fill'),
      arrow: read('.arrow path', 'stroke'),
      handle: read('.link-handle', 'stroke'),
    }
  })
}

for (const variant of VARIANTS.NebulaGanttChart) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${GANTT}-${variant} ${combo.id} sin violaciones axe y con contraste`, async ({ page }) => {
      if (variant === 'muchas' || variant === 'extremo') test.slow()
      const root = await openGantt(page, variant)
      await applyCombo(page, combo)
      const results = await new AxeBuilder({ page })
        .include('[data-testid="story-root"]')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
      if (stateOf(variant) !== 'ready' || variant === 'vacio') return
      const headers = root.locator('.lower-text, .upper-text')
      const count = await headers.count()
      expect(count).toBeGreaterThan(0)
      for (let index = 0; index < Math.min(count, 8); index += 1) {
        await headers.nth(index).scrollIntoViewIfNeeded()
        await expectContrast(page, headers.nth(index), 'texto', 1)
      }
      await root.locator('.gantt-container').evaluate((element) => element.scrollTo({ left: 0 }))
      if (variant === 'extremo' || variant === 'muchas') return
      const paint = await paints(root)
      const board = opaque(paint.board, [255, 255, 255])
      const bar = opaque(paint.bar, board)
      const withProgress = opaque(paint.progress, bar)
      const label = rgb(paint.label)
      for (const under of [bar, withProgress]) {
        const ratio = contrastRatio(compositeOver(label, under), under)
        expect(meetsContrast(ratio, 'texto'), `texto de la barra ${ratio.toFixed(2)}`).toBe(true)
      }
      for (const [name, color] of [
        ['contorno de la barra', paint.barStroke],
        ['flecha de dependencia', paint.arrow],
      ] as const) {
        const ratio = contrastRatio(compositeOver(rgb(color), board), board)
        expect(meetsContrast(ratio, 'icono'), `${name} ${ratio.toFixed(2)}`).toBe(true)
      }
      if (combo.motion === 'reduce') {
        await expectNoTransitions(root.locator('.bar-wrapper .bar'))
        expect(await root.locator('animate').count()).toBe(0)
      }
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
  test(`@a11y ${GANTT} anillo de foco de la barra y de los botones ${combo.id}`, async ({ page }) => {
    const root = await openGantt(page, 'con-datos')
    await applyCombo(page, combo)
    const bar = bars(root).first()
    await bar.focus()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Tab')
    await expect(bar).toBeFocused()
    const ring = await bar.evaluate((element) => {
      const style = getComputedStyle(element)
      return { style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth), color: style.outlineColor }
    })
    expect(ring.style).toBe('solid')
    expect(ring.width).toBeGreaterThanOrEqual(2)
    const board = opaque((await paints(root)).board, [255, 255, 255])
    const ratio = contrastRatio(compositeOver(rgb(ring.color), board), board)
    expect(meetsContrast(ratio, 'foco'), `anillo ${ratio.toFixed(2)}`).toBe(true)
    await selectBar(root, 0)
    const handle = root.locator('.bar-wrapper').first().locator('.link-handle')
    const handleRatio = contrastRatio(compositeOver(rgb((await paints(root)).handle), board), board)
    expect(await handle.count()).toBe(1)
    expect(meetsContrast(handleRatio, 'icono')).toBe(true)
  })
}

test(`@a11y ${GANTT} el panel de la barra elegida pasa axe y sus iconos tienen contraste`, async ({ page }) => {
  test.slow()
  const root = await openGantt(page, 'con-datos')
  for (const combo of buildMatrix().filter((item) => item.motion === 'normal')) {
    await applyCombo(page, combo)
    await selectBar(root, 1)
    const results = await new AxeBuilder({ page })
      .include('[data-testid="story-root"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
    const icons = root.locator('.panel button .btn-icon')
    await expectContrast(page, icons, 'icono', await icons.count())
  }
})

test(`@a11y ${GANTT} las barras anuncian su nombre y la fecha nueva queda en la región en vivo`, async ({ page }) => {
  const root = await openGantt(page, 'con-datos')
  await expect(bars(root).nth(1)).toHaveAttribute('aria-label', 'Diseño, del 5 dic 2026 al 10 dic 2026, avance 60%, depende de Análisis')
  await expect(bars(root).nth(1)).toHaveAttribute('role', 'button')
  await bars(root).first().focus()
  await page.keyboard.press('ArrowDown')
  await expect(bars(root).nth(1)).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(root.locator('[aria-live="polite"]')).toHaveText('Diseño: del 6 dic 2026 al 11 dic 2026')
})

test(`@a11y ${GANTT} el movimiento reducido quita las transiciones de la barra y de las asas`, async ({ page }) => {
  const root = await openGantt(page, 'con-datos')
  const combo = buildMatrix().find((item) => item.motion === 'reduce')!
  await applyCombo(page, combo)
  await expectNoTransitions(root.locator('.bar-wrapper .bar'))
  await selectBar(root, 0)
  await expectNoTransitions(root.locator('.link-handle').first())
  expect(await root.locator('animate').count()).toBe(0)
})
