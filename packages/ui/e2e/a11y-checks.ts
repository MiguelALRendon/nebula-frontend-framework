import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page } from '@playwright/test'
import { measureContrast } from './a11y'
import { contrastRatio, meetsContrast, parseRgb } from '../src/utils/quality/contrast'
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

export async function expectNoTransitions(locators: Locator): Promise<void> {
  const durations = await locators.evaluateAll((elements) =>
    elements.flatMap((element) =>
      getComputedStyle(element).transitionDuration.split(',').map((value) => {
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

export async function expectRing(control: Locator, surface: Locator, expectedCount: number): Promise<void> {
  expect(await control.count()).toBe(expectedCount)
  const surfaceColor = parseRgb(await surface.evaluate((element) => getComputedStyle(element).backgroundColor))
  expect(surfaceColor).not.toBeNull()
  const rings = await control.evaluateAll((elements) => elements.map((element) => ({ color: getComputedStyle(element).color, shadow: getComputedStyle(element).boxShadow })))
  for (const ring of rings) {
    const color = parseRgb(ring.color)
    expect(color, ring.color).not.toBeNull()
    expect(ring.shadow, 'sin contorno de control').toContain('inset')
    expect(ring.shadow, 'el contorno no usa el color del control').toContain(ring.color)
    const ratio = contrastRatio([color!.r, color!.g, color!.b], [surfaceColor!.r, surfaceColor!.g, surfaceColor!.b])
    expect(ratio, `razon ${ratio.toFixed(2)} (contorno)`).toBeGreaterThanOrEqual(3)
  }
}
