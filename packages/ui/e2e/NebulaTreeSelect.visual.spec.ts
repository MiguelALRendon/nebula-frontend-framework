import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const GESTOS: Record<string, Gesture> = { abierto: 'click', contenedor: 'click', hover: 'hover', foco: 'focus' }

for (const estado of VARIANTS.NebulaTreeSelect) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatreeselect-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatreeselect', `nebulatreeselect-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, '[role="combobox"]', GESTOS[estado] ?? 'none')
      await expect(page).toHaveScreenshot(`nebulatreeselect-${estado}-${combo.id}.png`)
    })
  }
}
