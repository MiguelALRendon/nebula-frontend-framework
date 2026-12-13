import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaTable
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatable-${estado} ${combo.id}`, async ({ page }) => {
      if (estado === 'movil') await page.setViewportSize({ width: 390, height: 844 })
      const root = await openVariant(page, 'nebulatable', `nebulatable-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, 'button.sort', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulatable-${estado}-${combo.id}.png`)
    })
  }
}
