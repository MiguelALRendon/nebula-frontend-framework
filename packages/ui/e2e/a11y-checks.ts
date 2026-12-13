import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page } from '@playwright/test'
import { measureCircleRing, measureContrast } from './contrast-measure'
import { compositeOver, contrastRatio, meetsContrast, parseRgb, type Rgb } from '../src/utils/quality/contrast'
import { REDUCED_MS } from './helpers'

export type Kind = 'texto' | 'icono' | 'foco'

export async function expectContrast(page: Page, locators: Locator, kind: Kind, expected: number): Promise<void> {
  const total = await locators.count()
  expect(total).toBe(expected)
  for (let index = 0; index < total; index += 1) {
    const ratio = await measureContrast(page, locators.nth(index), kind)
    expect(meetsContrast(ratio, kind), `razon ${ratio.toFixed(2)} (${kind})`).toBe(true)
  }
}

export async function expectFocusRing(page: Page, focused: Locator): Promise<void> {
  await expect(focused).toBeFocused()
  const outline = await focused.evaluate((element) => {
    const style = getComputedStyle(element)
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
  })
  expect(outline.style).toBe('solid')
  expect(outline.width).toBeGreaterThanOrEqual(2)
  expect(meetsContrast(await measureContrast(page, focused, 'foco'), 'foco')).toBe(true)
}

export async function expectCircleFocusRing(page: Page, focused: Locator): Promise<void> {
  await expect(focused).toBeFocused()
  await expect(focused).toHaveCSS('outline-style', 'solid')
  expect(meetsContrast(await measureCircleRing(page, focused), 'foco')).toBe(true)
}

export async function expectNoTransitions(locators: Locator): Promise<void> {
  const durations = await locators.evaluateAll((elements) =>
    elements.flatMap((element) =>
      getComputedStyle(element)
        .transitionDuration.split(',')
        .map((value) => {
          const text = value.trim()
          return text.endsWith('ms') ? parseFloat(text) : parseFloat(text) * 1000
        }),
    ),
  )
  expect(durations.length).toBeGreaterThan(0)
  for (const duration of durations) expect(duration).toBeLessThanOrEqual(REDUCED_MS)
}

export async function expectFieldRing(page: Page, input: Locator, wrapper: Locator): Promise<void> {
  await expect(input).toBeFocused()
  const outline = await wrapper.evaluate((element) => {
    const style = getComputedStyle(element)
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
  })
  expect(outline.style).toBe('solid')
  expect(outline.width).toBeGreaterThanOrEqual(2)
  expect(meetsContrast(await measureContrast(page, wrapper, 'foco'), 'foco')).toBe(true)
}

export async function expectFillContrast(fill: Locator, surface: Locator, expectedCount: number): Promise<void> {
  expect(await fill.count()).toBe(expectedCount)
  const surfaceColor = await surface.evaluate((element) => getComputedStyle(element).backgroundColor)
  const base = parseRgb(surfaceColor)
  expect(base, surfaceColor).not.toBeNull()
  const fills = await fill.evaluateAll((elements) => elements.map((element) => getComputedStyle(element).backgroundColor))
  for (const css of fills) {
    const color = parseRgb(css)
    expect(color, css).not.toBeNull()
    const ratio = contrastRatio([color!.r, color!.g, color!.b], [base!.r, base!.g, base!.b])
    expect(ratio, `razon ${ratio.toFixed(2)} (relleno)`).toBeGreaterThanOrEqual(3)
  }
}

export async function expectDialogClean(page: Page, dialog: Locator): Promise<void> {
  const id = await dialog.getAttribute('id')
  expect(id).toBeTruthy()
  const results = await new AxeBuilder({ page }).include(`[id="${id}"]`).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
}

export interface RingMeasure {
  ring: Rgb
  outer: number
}

type Layer = [number, number, number, number]
const toRgba = ([r, g, b, a]: Layer) => ({ r, g, b, a })
const WHITE: Rgb = [255, 255, 255]
const flatten = (stack: Layer[]): Rgb => stack.reduceRight<Rgb>((base, top) => compositeOver(toRgba(top), base), WHITE)

export async function measureRings(control: Locator): Promise<RingMeasure[]> {
  const raw = await control.evaluateAll((elements) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    const rgba = (css: string): [number, number, number, number] => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = '#000'
      context.fillStyle = css
      context.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
      return [r, g, b, a / 255]
    }
    const layers = (start: Element | null): [number, number, number, number][] => {
      const stack: [number, number, number, number][] = []
      for (let node = start; node; node = node.parentElement) {
        const color = rgba(getComputedStyle(node).backgroundColor)
        if (color[3] > 0) stack.push(color)
        if (color[3] >= 1) break
      }
      return stack
    }
    return elements.map((element) => {
      const style = getComputedStyle(element)
      const matches = [...style.boxShadow.matchAll(/((?:rgba?|color)\([^)]*\))\s+0px\s+0px\s+0px\s+[\d.]+px\s+inset/g)]
      return {
        ring: matches.length > 0 ? rgba(matches[matches.length - 1][1]) : null,
        outer: layers(element.parentElement),
      }
    })
  })
  return raw.map((item) => {
    expect(item.ring, 'el control no tiene contorno inset').not.toBeNull()
    const ring: Rgb = [item.ring![0], item.ring![1], item.ring![2]]
    return { ring, outer: contrastRatio(ring, flatten(item.outer)) }
  })
}

export async function expectControlRings(control: Locator, expectedCount: number, label: string): Promise<RingMeasure[]> {
  expect(await control.count(), label).toBe(expectedCount)
  const measures = await measureRings(control)
  for (const measure of measures) {
    expect(measure.outer, `${label}: contorno contra la superficie exterior ${measure.outer.toFixed(2)}`).toBeGreaterThanOrEqual(3)
  }
  return measures
}
