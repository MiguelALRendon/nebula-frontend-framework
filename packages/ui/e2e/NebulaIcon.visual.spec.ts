import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaIcon
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaicon-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaicon', `nebulaicon-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, '.n-icon', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulaicon-${estado}-${combo.id}.png`)
    })
  }
}
