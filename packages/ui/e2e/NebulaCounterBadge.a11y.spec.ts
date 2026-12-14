import { expect, test } from '@playwright/test'
import { contrastRatio, parseRgb, type Rgb } from '../src/utils/quality/contrast'
import { expectControlRings } from './a11y-checks'
import { narrowSuite } from './feedbackSuites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulacounterbadge', variants: VARIANTS.NebulaCounterBadge }

axeSuite(spec)
narrowSuite(spec)

const rgb = (css: string): Rgb => {
  const color = parseRgb(css)!
  return [color.r, color.g, color.b]
}

for (const combo of buildMatrix()) {
  test(`@a11y nebulacounterbadge contraste de la cifra y del anillo ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, spec.storyId, `${spec.storyId}-cien`)
    await applyCombo(page, combo)
    const [color, fill] = await root.locator('.bubble').evaluate((element) => [getComputedStyle(element).color, getComputedStyle(element).backgroundColor])
    expect(contrastRatio(rgb(color), rgb(fill))).toBeGreaterThanOrEqual(4.5)
    await expectControlRings(root.locator('.bubble'), 1, `burbuja ${combo.theme}`)
  })
}

test('@a11y nebulacounterbadge respeta el tope y la regla del cero', async ({ page }) => {
  for (const [variant, bubble, spoken] of [
    ['noventa-nueve', '99', '99 notificaciones'],
    ['cien', '99+', '100 notificaciones'],
    ['ingles', '3', '3 notifications'],
  ]) {
    const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
    await expect(root.locator('.bubble')).toHaveText(bubble)
    await expect(root.locator('.counter .sr-only')).toHaveText(spoken)
  }
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-cero`)
  await expect(root.locator('.bubble')).toHaveCount(0)
  await expect(root.locator('.counter .sr-only')).toHaveText('0 notificaciones')
})
