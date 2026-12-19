import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaGlassMenu
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulaglassmenu-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulaglassmenu', `nebulaglassmenu-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, '.gmenu', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulaglassmenu-${estado}-${combo.id}.png`)
    })
  }
}
