import { expect, test } from '@playwright/test'
import { expectContrast, expectFocusRing, expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite, type SuiteSpec } from './suites'

const NARROW_WIDTH = 320

export function narrowSuite({ storyId, variants }: SuiteSpec): void {
  for (const variant of variants) {
    test(`@browsers ${storyId}-${variant} no desborda a ${NARROW_WIDTH}px`, async ({ page }) => {
      await page.setViewportSize({ width: NARROW_WIDTH, height: 640 })
      await openVariant(page, storyId, `${storyId}-${variant}`)
      const overflow = await page.evaluate(() =>
        [document.documentElement, ...document.querySelectorAll('[data-testid="story-root"] *')]
          .filter((element) => !(element instanceof SVGElement))
          .map((element) => element.getBoundingClientRect().right - window.innerWidth)
          .reduce((worst, excess) => Math.max(worst, excess), 0),
      )
      expect(overflow).toBeLessThanOrEqual(0)
    })
  }
}

export function feedbackA11ySuite(spec: SuiteSpec, texts: string[], icon: string): void {
  axeSuite(spec)

  for (const variant of spec.variants) {
    for (const combo of buildMatrix()) {
      test(`@a11y ${spec.storyId}-${variant} contraste de texto, icono y botones ${combo.id}`, async ({ page }) => {
        const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
        await applyCombo(page, combo)
        for (const text of texts) await expectContrast(page, root.locator(text).first(), 'texto', 1)
        await expectContrast(page, root.locator(icon), 'icono', 1)
        for (const button of await root.locator('button .btn-icon').all()) await expectContrast(page, button, 'icono', 1)
        if (combo.motion === 'reduce') await expectNoTransitions(root.locator('button'))
      })
    }
  }

  narrowSuite(spec)

  for (const combo of buildMatrix().filter((item) => item.density === 'comfortable' && item.motion === 'normal')) {
    test(`@a11y ${spec.storyId} anillo de foco de los botones ${combo.id}`, async ({ page }) => {
      for (const variant of spec.variants) {
        const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
        await applyCombo(page, combo)
        const buttons = await root.locator('button').all()
        expect(buttons.length).toBeGreaterThan(0)
        for (const button of buttons) {
          await button.focus()
          await page.keyboard.press('Shift+Tab')
          await page.keyboard.press('Tab')
          await expectFocusRing(page, button)
        }
      }
    })
  }
}
