import { expect, test } from '@playwright/test'
import { auditFailures, auditStory } from './a11y'
import { expectControlRings } from './a11y-checks'
import { applyCombo, collectErrors, densityCombos, dialogFor, MIN_TOUCH_PX, MOBILE_WIDTH, openVariant, sandboxUrl, sizesOf } from './helpers'
import { buildMatrix } from './matrix'

export interface SuiteSpec {
  storyId: string
  variants: readonly string[]
}

export function browsersSuite({ storyId, variants }: SuiteSpec, expectedRoot: string): void {
  for (const variant of variants) {
    test(`@browsers ${storyId}-${variant} sin errores de consola`, async ({ page }) => {
      const errors = collectErrors(page)
      const root = await openVariant(page, storyId, `${storyId}-${variant}`)
      await expect(root.locator(expectedRoot).first()).toBeVisible()
      expect(errors).toEqual([])
    })

    test(`@browsers ${storyId}-${variant} cabe en ${MOBILE_WIDTH}px sin desbordar`, async ({ page }) => {
      await page.setViewportSize({ width: MOBILE_WIDTH, height: 640 })
      const root = await openVariant(page, storyId, `${storyId}-${variant}`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow).toBeLessThanOrEqual(0)
      const box = await root.boundingBox()
      expect(box).not.toBeNull()
      expect(box!.x + box!.width).toBeLessThanOrEqual(MOBILE_WIDTH + 1)
    })
  }
}

export function densitySuite({ storyId, variants }: SuiteSpec, targets: { selector: string; count: number }[]): void {
  for (const variant of variants) {
    for (const combo of densityCombos()) {
      test(`@density ${storyId}-${variant} objetivos tactiles (${targets.map((target) => target.selector).join(' ')}) de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({
        page,
      }) => {
        const root = await openVariant(page, storyId, `${storyId}-${variant}`)
        await applyCombo(page, combo)
        for (const target of targets) {
          const sizes = await sizesOf(root.locator(target.selector))
          expect(sizes, target.selector).toHaveLength(target.count)
          for (const size of sizes) {
            expect(size.width, `${target.selector} ancho`).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
            expect(size.height, `${target.selector} alto`).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
          }
        }
      })
    }
  }
}

export function densityShrinksSuite({ storyId }: SuiteSpec, variant: string, selector: string): void {
  test(`@density ${storyId}-${variant} el modo compacto no es mayor que el comodo`, async ({ page }) => {
    const root = await openVariant(page, storyId, `${storyId}-${variant}`)
    const measure = async (density: 'comfortable' | 'compact') => {
      const combo = densityCombos().find((item) => item.density === density)!
      await applyCombo(page, combo)
      const sizes = await sizesOf(root.locator(selector))
      return sizes.map((size) => size.height)
    }
    const comfortable = await measure('comfortable')
    const compact = await measure('compact')
    expect(compact).toHaveLength(comfortable.length)
    compact.forEach((height, index) => expect(height).toBeLessThanOrEqual(comfortable[index]))
    expect(compact.reduce((sum, height) => sum + height, 0)).toBeLessThan(comfortable.reduce((sum, height) => sum + height, 0))
  })
}

export function axeSuite({ storyId, variants }: SuiteSpec): void {
  for (const variant of variants) {
    for (const combo of buildMatrix()) {
      test(`@a11y ${storyId}-${variant} ${combo.id} sin violaciones axe`, async ({ page }) => {
        const result = await auditStory(page, sandboxUrl(storyId, `${storyId}-${variant}`), combo)
        expect(auditFailures(result, true)).toEqual([])
      })
    }
  }
}

export interface OpenSpec extends SuiteSpec {
  fieldSelector: string
  ariaSelector?: string
  variants: readonly string[]
}

export function surfaceSuite(spec: OpenSpec, name: string, targets: { selector: string; min: number }[]): void {
  for (const combo of densityCombos()) {
    for (const variant of spec.variants) {
      test(`@density ${spec.storyId}-${variant} superficie abierta con objetivos de ${MIN_TOUCH_PX}px en ${combo.density}`, async ({ page }) => {
        const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
        await applyCombo(page, combo)
        await root.locator(spec.fieldSelector).first().click()
        const dialog = await dialogFor(root.locator(spec.ariaSelector ?? spec.fieldSelector))
        await expect(dialog).toBeVisible()
        for (const target of targets) {
          const sizes = await sizesOf(dialog.locator(target.selector))
          expect(sizes.length, `${name} ${target.selector}`).toBeGreaterThanOrEqual(target.min)
          for (const size of sizes) {
            expect(size.width, `${target.selector} ancho`).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
            expect(size.height, `${target.selector} alto`).toBeGreaterThanOrEqual(MIN_TOUCH_PX)
          }
        }
      })
    }
  }
}

export function mobileOpenSuite(spec: OpenSpec): void {
  test(`@browsers ${spec.storyId} abierto cabe en ${MOBILE_WIDTH}px dentro de la ventana`, async ({ page }) => {
    await page.setViewportSize({ width: MOBILE_WIDTH, height: 640 })
    const root = await openVariant(page, spec.storyId, `${spec.storyId}-${spec.variants[0]}`)
    await root.locator(spec.fieldSelector).first().click()
    const dialog = await dialogFor(root.locator(spec.ariaSelector ?? spec.fieldSelector))
    await expect(dialog).toBeVisible()
    const box = (await dialog.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(MOBILE_WIDTH + 1)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.y + box.height).toBeLessThanOrEqual(640 + 1)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}

export interface RingCase {
  variant: string
  open?: string
  keys?: string[]
  targets: { selector: string; count: number }[]
}

export function ringSuite(storyId: string, cases: RingCase[]): void {
  for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
    for (const ringCase of cases) {
      test(`@a11y ${storyId}-${ringCase.variant}${ringCase.open ? ' abierto' : ''} contorno de controles y estados de al menos 3:1 ${combo.id}`, async ({
        page,
      }) => {
        const root = await openVariant(page, storyId, `${storyId}-${ringCase.variant}`)
        await applyCombo(page, combo)
        if (ringCase.open) {
          await root.locator(ringCase.open).first().click()
          for (const key of ringCase.keys ?? []) await page.keyboard.press(key)
        }
        await page.evaluate(() =>
          Promise.allSettled(
            document
              .getAnimations()
              .filter((animation) => animation instanceof CSSTransition)
              .map((animation) => animation.finished),
          ),
        )
        const scope = ringCase.open ? page.locator('body') : root
        for (const target of ringCase.targets) {
          const measures = await expectControlRings(
            scope.locator(target.selector),
            target.count,
            `${storyId}-${ringCase.variant} ${target.selector} ${combo.theme}`,
          )
          test.info().annotations.push({
            type: 'contorno',
            description: `${target.selector}|${combo.theme}|${Math.min(...measures.map((measure) => measure.outer)).toFixed(2)}`,
          })
        }
      })
    }
  }
}
