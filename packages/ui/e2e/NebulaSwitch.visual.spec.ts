import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaSwitch
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaswitch-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaswitch', `nebulaswitch-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, '.sw', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulaswitch-${estado}-${combo.id}.png`)
    })
  }
}
