import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaTopbar
const GESTOS: Record<string, Gesture> = { hover: 'hover', foco: 'focus', resultados: 'click' }
const OBJETIVOS: Record<string, string> = { hover: '.tb-crumb', resultados: '.tb-search input' }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatopbar-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatopbar', `nebulatopbar-${estado}`)
      await applyCombo(page, combo)
      await perform(page, root, OBJETIVOS[estado] ?? '.tb-search input', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulatopbar-${estado}-${combo.id}.png`)
    })
  }
}
