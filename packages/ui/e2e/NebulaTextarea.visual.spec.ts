import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'

const ESTADOS = ['vacio', 'con-texto', 'hover', 'presionado', 'foco', 'limite-cercano', 'limite-alcanzado', 'error', 'deshabilitado', 'maximo-filas', 'sin-autoajuste']
const GESTOS: Record<string, [Gesture, string]> = {'presionado': ['press', '.ta-input'], 'hover': ['hover', '.ta-input'], 'foco': ['focus', '']}

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatextarea-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatextarea', `nebulatextarea-${estado}`)
      await applyCombo(page, combo)
      const [gesture, target] = GESTOS[estado] ?? ['none', '']
      await perform(page, root, target, gesture)
      await expect(root).toHaveScreenshot(`nebulatextarea-${estado}-${combo.id}.png`)
    })
  }
}
