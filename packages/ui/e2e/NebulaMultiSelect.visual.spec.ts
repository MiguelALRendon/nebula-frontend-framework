import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, settled, type Gesture } from './helpers'

const CERRADOS = ['vacio', 'hover', 'presionado', 'foco', 'con-etiquetas', 'maximo', 'error', 'deshabilitado']
const ABIERTOS = ['abierto', 'sin-resultados']
const GESTOS: Record<string, [Gesture, string]> = { hover: ['hover', '.ms-field'], presionado: ['press', '.ms-field'], foco: ['focus', ''] }

for (const estado of [...CERRADOS, ...ABIERTOS]) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulamultiselect-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulamultiselect', `nebulamultiselect-${estado}`)
      await applyCombo(page, combo)
      if (ABIERTOS.includes(estado)) {
        await root.locator('.ms-input').click()
        if (estado === 'sin-resultados') await page.keyboard.type('zzz')
        await settled(page.locator('.ms-pop'))
        await expect(page).toHaveScreenshot(`nebulamultiselect-${estado}-${combo.id}.png`)
        return
      }
      const [gesture, target] = GESTOS[estado] ?? ['none', '']
      await perform(page, root, target, gesture)
      await expect(root).toHaveScreenshot(`nebulamultiselect-${estado}-${combo.id}.png`)
    })
  }
}
