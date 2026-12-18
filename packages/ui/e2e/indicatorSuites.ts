import { expect, test } from '@playwright/test'
import { expectContrast, type Kind } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import type { SuiteSpec } from './suites'

export interface ContrastTarget {
  selector: string
  kind: Kind
}

export function contrastSuite({ storyId, variants }: SuiteSpec, targets: ContrastTarget[]): void {
  for (const variant of variants) {
    for (const combo of buildMatrix()) {
      test(`@a11y ${storyId}-${variant} contraste de texto e iconos ${combo.id}`, async ({ page }) => {
        const root = await openVariant(page, storyId, `${storyId}-${variant}`)
        await applyCombo(page, combo)
        for (const target of targets) {
          const found = root.locator(target.selector)
          const count = await found.count()
          if (count > 0) await expectContrast(page, found, target.kind, count)
        }
      })
    }
  }
}

export function textOverflowSuite({ storyId, variants }: SuiteSpec): void {
  for (const variant of variants) {
    test(`@browsers ${storyId}-${variant} el texto no desborda su caja a 320px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 })
      await openVariant(page, storyId, `${storyId}-${variant}`)
      const spilled = await page.evaluate(() => {
        const root = document.querySelector('[data-testid="story-root"]')
        return [...document.querySelectorAll('[data-testid="story-root"] *')]
          .filter((element) => !(element instanceof SVGElement))
          .filter((element) => {
            for (let node: Element | null = element; node && node !== root; node = node.parentElement)
              if (getComputedStyle(node).overflowX !== 'visible') return false
            return true
          })
          .filter((element) => element.scrollWidth > element.clientWidth + 1 && element.clientWidth > 0)
          .map((element) => `${element.tagName.toLowerCase()}.${element.className}`)
      })
      expect(spilled).toEqual([])
    })
  }
}
