import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'

const ESTADOS = ['vacio', 'hover', 'presionado', 'foco', 'con-etiquetas', 'maximo', 'error', 'deshabilitado']
const GESTOS: Record<string, [Gesture, string]> = { hover: ['hover', '.tg-field'], presionado: ['press', '.tag-chip-remove'], foco: ['focus', ''] }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulataginput-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulataginput', `nebulataginput-${estado}`)
      await applyCombo(page, combo)
      if (estado === 'error') {
        await root.locator('.tg-input').fill('urgente')
        await root.locator('.tg-input').press('Enter')
        await expect(root.locator('.tg-note.is-error')).toBeVisible()
      }
      const [gesture, target] = GESTOS[estado] ?? ['none', '']
      await perform(page, root, target, gesture)
      await expect(root).toHaveScreenshot(`nebulataginput-${estado}-${combo.id}.png`)
    })
  }
}
