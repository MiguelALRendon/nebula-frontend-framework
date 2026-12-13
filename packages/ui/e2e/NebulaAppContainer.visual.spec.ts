import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

const ID = 'nebulaappcontainer'
const ESTRECHOS: readonly string[] = ['movil', 'panel']

for (const estado of VARIANTS.NebulaAppContainer) {
  for (const combo of buildMatrix()) {
    test(`@visual ${ID}-${estado} ${combo.id}`, async ({ page }) => {
      if (ESTRECHOS.includes(estado)) await page.setViewportSize({ width: 375, height: 700 })
      const root = await openVariant(page, ID, `${ID}-${estado}`)
      await applyCombo(page, combo)
      if (estado === 'panel') await root.getByRole('button', { name: 'Abrir navegación' }).click()
      await expect(page).toHaveScreenshot(`${ID}-${estado}-${combo.id}.png`)
    })
  }
}
