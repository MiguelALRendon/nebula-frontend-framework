import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, settled, type Gesture, dialogFor } from './helpers'

const CERRADOS = ['cerrado', 'con-valor', 'hover', 'presionado', 'foco', 'deshabilitado', 'al-pie']
const ABIERTOS = ['abierto', 'abierto-con-limites']
const GESTOS: Record<string, Gesture> = { hover: 'hover', presionado: 'press', foco: 'focus' }

for (const estado of [...CERRADOS, ...ABIERTOS]) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulatimepicker-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulatimepicker', `nebulatimepicker-${estado}`)
      await applyCombo(page, combo)
      if (ABIERTOS.includes(estado)) {
        await root.locator('.tp-open').first().click()
        const dialog = await dialogFor(root.locator('.tp-input'))
        await settled(dialog)
        await expect(page).toHaveScreenshot(`nebulatimepicker-${estado}-${combo.id}.png`)
        return
      }
      await perform(page, root, '.tp-input', GESTOS[estado] ?? 'none')
      await expect(root).toHaveScreenshot(`nebulatimepicker-${estado}-${combo.id}.png`)
    })
  }
}
