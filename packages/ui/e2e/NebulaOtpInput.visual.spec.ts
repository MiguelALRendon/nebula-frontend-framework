import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaOtpInput
const GESTOS: Record<string, [Gesture, string]> = { hover: ['hover', '.otp-cell'], foco: ['focus', ''] }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaotpinput-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaotpinput', `nebulaotpinput-${estado}`)
      await applyCombo(page, combo)
      const [gesture, target] = GESTOS[estado] ?? ['none', '']
      await perform(page, root, target, gesture)
      await expect(root).toHaveScreenshot(`nebulaotpinput-${estado}-${combo.id}.png`)
    })
  }
}
