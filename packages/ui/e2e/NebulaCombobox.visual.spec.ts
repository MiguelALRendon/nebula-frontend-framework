import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, settled, type Gesture } from './helpers'

const CERRADOS = ['reposo', 'con-valor', 'hover', 'presionado', 'foco', 'error', 'deshabilitado']
const ABIERTOS = ['abierto', 'cargando', 'vacio', 'con-crear']
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of [...CERRADOS, ...ABIERTOS]) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulacombobox-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulacombobox', `nebulacombobox-${estado}`)
      await applyCombo(page, combo)
      if (ABIERTOS.includes(estado)) {
        await root.locator('.cb-input').click()
        if (estado === 'con-crear') await page.keyboard.type('nuevo')
        const pop = page.locator('.cb-pop')
        await settled(pop)
        await expect(page).toHaveScreenshot(`nebulacombobox-${estado}-${combo.id}.png`)
        return
      }
      await perform(page, root, '.cb-field', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulacombobox-${estado}-${combo.id}.png`)
    })
  }
}
