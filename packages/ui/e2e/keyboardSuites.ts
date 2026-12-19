import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectNoTransitions } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

export interface KeyboardToggle {
  storyId: string
  variant: string
  selector: string
  attribute: string
  before: string
  after: string
  key?: string
}

export function keyboardToggleSuite({ storyId, variant, selector, attribute, before, after, key = 'Space' }: KeyboardToggle): void {
  test(`@a11y ${storyId}-${variant} el teclado (${key}) cambia ${attribute} del control enfocado`, async ({ page }) => {
    const root = await openVariant(page, storyId, `${storyId}-${variant}`)
    const control = root.locator(selector).first()
    await expect(control).toHaveAttribute(attribute, before)
    await page.keyboard.press('Tab')
    await control.focus()
    await page.keyboard.press(key)
    await expect(control).toHaveAttribute(attribute, after)
  })
}

export function reducedMotionSuite(storyId: string, variant: string, selector: string): void {
  for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
    test(`@a11y ${storyId}-${variant} sin transiciones con movimiento reducido ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, storyId, `${storyId}-${variant}`)
      await applyCombo(page, combo)
      await expectNoTransitions(root.locator(selector))
    })
  }
}

export function teleportedAxeSuite(storyId: string, variant: string, selector: string): void {
  for (const combo of buildMatrix()) {
    test(`@a11y ${storyId}-${variant} ${selector} sin violaciones axe ${combo.id}`, async ({ page }) => {
      await openVariant(page, storyId, `${storyId}-${variant}`)
      await applyCombo(page, combo)
      await page.locator(selector).first().waitFor()
      const results = await new AxeBuilder({ page }).include(selector).withTags(WCAG_TAGS).analyze()
      expect(results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`)).toEqual([])
    })
  }
}

export interface PopupKeyboard {
  storyId: string
  variant: string
  trigger: string
  popup: string
  open: string
}

export function popupKeyboardSuite({ storyId, variant, trigger, popup, open }: PopupKeyboard): void {
  test(`@a11y ${storyId}-${variant} ${open} abre la superficie y Escape la cierra devolviendo el foco`, async ({ page }) => {
    const root = await openVariant(page, storyId, `${storyId}-${variant}`)
    const control = root.locator(trigger).first()
    await page.keyboard.press('Tab')
    await control.focus()
    await page.keyboard.press(open)
    await expect(page.locator(popup).first()).toBeVisible()
    await expect(control).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Escape')
    await expect(page.locator(popup)).toHaveCount(0)
    await expect(control).toBeFocused()
    await expect(control).toHaveAttribute('aria-expanded', 'false')
  })
}
