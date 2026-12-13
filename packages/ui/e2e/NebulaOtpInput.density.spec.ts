import { expect, test } from '@playwright/test'
import { densityShrinksSuite, densitySuite } from './suites'
import { applyCombo, densityCombos, openVariant } from './helpers'

densitySuite({ storyId: 'nebulaotpinput', variants: ['vacio', 'completo'] }, [
  { selector: '.otp-box', count: 6 },
  { selector: '.otp-cell', count: 6 },
])
densityShrinksSuite({ storyId: 'nebulaotpinput', variants: ['vacio'] }, 'vacio', '.otp-box')

for (const combo of densityCombos()) {
  test(`@density nebulaotpinput las casillas usan cifras tabulares centradas en ${combo.density}`, async ({ page }) => {
    const root = await openVariant(page, 'nebulaotpinput', 'nebulaotpinput-completo')
    await applyCombo(page, combo)
    const style = await root
      .locator('.otp-cell')
      .first()
      .evaluate((element) => ({ numeric: getComputedStyle(element).fontVariantNumeric, align: getComputedStyle(element).textAlign }))
    expect(style.numeric).toContain('tabular-nums')
    expect(style.align).toBe('center')
  })
}
