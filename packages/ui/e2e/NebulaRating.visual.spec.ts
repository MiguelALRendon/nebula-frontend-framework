import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'

const ESTADOS = ['cero', 'hover', 'presionado', 'foco', 'parcial', 'maximo', 'niveles', 'solo-lectura', 'deshabilitado']
const GESTOS: Record<string, [Gesture, string]> = { hover: ['hover', '.rt-step:nth-child(4)'], presionado: ['press', '.rt-step:nth-child(2)'], foco: ['focus', ''] }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebularating-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebularating', `nebularating-${estado}`)
      await applyCombo(page, combo)
      const [gesture, target] = GESTOS[estado] ?? ['none', '']
      await perform(page, root, target, gesture)
      await expect(root).toHaveScreenshot(`nebularating-${estado}-${combo.id}.png`)
    })
  }
}
