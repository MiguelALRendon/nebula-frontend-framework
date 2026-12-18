import { expect, test, type Locator } from '@playwright/test'
import { contrastRatio, type Rgb } from '../src/utils/quality/contrast'
import { applyCombo, buildMatrix, collectErrors, densityCombos, MIN_TOUCH_PX, openVariant, sizesOf } from './helpers'
import type { SuiteSpec } from './suites'

const NARROW_WIDTH = 320
const MIN_MARK_RATIO = 3
const MIN_TEXT_RATIO = 4.5

interface Sampled {
  marks: Rgb[]
  surface: Rgb
}

async function sample(root: Locator, selector: string, property: 'fill' | 'stroke' | 'backgroundColor'): Promise<Sampled> {
  return root.evaluate(
    (element, args) => {
      const canvas = document.createElement('canvas')
      canvas.width = 1
      canvas.height = 1
      const context = canvas.getContext('2d', { willReadFrequently: true })!
      const read = (css: string): [number, number, number] => {
        context.clearRect(0, 0, 1, 1)
        context.fillStyle = '#000'
        context.fillStyle = css
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data
        return [r, g, b]
      }
      const marks = [...element.querySelectorAll(args.selector)].map((mark) => read(getComputedStyle(mark)[args.property]))
      return { marks, surface: read(getComputedStyle(element).backgroundColor) }
    },
    { selector, property },
  )
}

export function chartMarkContrastSuite(
  { storyId }: SuiteSpec,
  variant: string,
  selector: string,
  property: 'fill' | 'stroke' | 'backgroundColor',
  expectedCount: number | undefined,
  ratio = MIN_MARK_RATIO,
) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${storyId}-${variant} contraste de ${selector} (${property}) ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, storyId, `${storyId}-${variant}`)
      await applyCombo(page, combo)
      const { marks, surface } = await sample(root, selector, property)
      if (expectedCount === undefined) expect(marks.length).toBeGreaterThan(0)
      else expect(marks).toHaveLength(expectedCount)
      for (const mark of marks) expect(contrastRatio(mark, surface), `${mark}`).toBeGreaterThanOrEqual(ratio)
    })
  }
}

export function chartTextContrastSuite({ storyId }: SuiteSpec, variant: string, selector = '.chart-label', expectedCount?: number) {
  chartMarkContrastSuite({ storyId, variants: [] }, variant, selector, 'fill', expectedCount, MIN_TEXT_RATIO)
}

export function chartNarrowSuite({ storyId, variants }: SuiteSpec) {
  for (const variant of variants) {
    test(`@browsers ${storyId}-${variant} no desborda a ${NARROW_WIDTH}px`, async ({ page }) => {
      await page.setViewportSize({ width: NARROW_WIDTH, height: 640 })
      const root = await openVariant(page, storyId, `${storyId}-${variant}`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow).toBeLessThanOrEqual(0)
      const box = (await root.boundingBox())!
      expect(box.x + box.width).toBeLessThanOrEqual(NARROW_WIDTH + 1)
    })
  }
}

export function chartBrowsersSuite({ storyId, variants }: SuiteSpec, selector = '.chart') {
  for (const variant of variants) {
    test(`@browsers ${storyId}-${variant} abre sin errores de consola`, async ({ page }) => {
      const errors = collectErrors(page)
      const root = await openVariant(page, storyId, `${storyId}-${variant}`)
      await expect(root.locator(selector).first()).toBeVisible()
      expect(errors).toEqual([])
    })
  }
}

export function chartDensitySuite({ storyId }: SuiteSpec, variant: string, selector: string, count: number) {
  for (const combo of densityCombos()) {
    test(`@density ${storyId}-${variant} ${selector} de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
      const root = await openVariant(page, storyId, `${storyId}-${variant}`)
      await applyCombo(page, combo)
      const sizes = await sizesOf(root.locator(selector))
      expect(sizes).toHaveLength(count)
      for (const size of sizes) {
        expect(size.width).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
        expect(size.height).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
      }
    })
  }
}

export function chartTabStopSuite({ storyId }: SuiteSpec, variant: string, selector: string, next = 'ArrowRight') {
  test(`@a11y ${storyId}-${variant} una sola parada de tabulación y flechas entre marcas`, async ({ page }) => {
    const root = await openVariant(page, storyId, `${storyId}-${variant}`)
    const marks = root.locator(selector)
    const total = await marks.count()
    expect(total).toBeGreaterThan(1)
    const stops = await marks.evaluateAll((elements) => elements.filter((element) => element.getAttribute('tabindex') === '0').length)
    expect(stops).toBe(1)
    await page.keyboard.press('Tab')
    await expect(marks.first()).toBeFocused()
    await page.keyboard.press(next)
    await expect(marks.nth(1)).toBeFocused()
    await page.keyboard.press('End')
    await expect(marks.nth(total - 1)).toBeFocused()
    await page.keyboard.press('Home')
    await expect(marks.first()).toBeFocused()
  })
}

export function chartFocusRingSuite({ storyId }: SuiteSpec, variant: string, selector: string, property: 'stroke' | 'outline-color') {
  for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
    test(`@a11y ${storyId}-${variant} anillo de foco de ${selector} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, storyId, `${storyId}-${variant}`)
      await applyCombo(page, combo)
      await page.keyboard.press('Tab')
      const focused = root.locator(selector).first()
      await expect(focused).toBeFocused()
      const value = await focused.evaluate((element, name) => {
        const canvas = document.createElement('canvas')
        canvas.width = 1
        canvas.height = 1
        const context = canvas.getContext('2d', { willReadFrequently: true })!
        context.fillStyle = getComputedStyle(element).getPropertyValue(name)
        context.fillRect(0, 0, 1, 1)
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data
        const surface = getComputedStyle(document.querySelector('[data-testid="story-root"]')!).backgroundColor
        context.fillStyle = surface
        context.fillRect(0, 0, 1, 1)
        const [sr, sg, sb] = context.getImageData(0, 0, 1, 1).data
        return { ring: [r, g, b], surface: [sr, sg, sb] }
      }, property)
      expect(contrastRatio(value.ring as unknown as Rgb, value.surface as unknown as Rgb)).toBeGreaterThanOrEqual(MIN_MARK_RATIO)
    })
  }
}
