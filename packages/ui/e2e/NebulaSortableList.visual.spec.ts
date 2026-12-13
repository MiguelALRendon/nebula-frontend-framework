import { expect, test, type Page } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

const handle = (page: Page) => page.locator('.handle').first()
const GESTOS: Record<string, (page: Page) => Promise<unknown>> = {
  hover: (page) => handle(page).hover(),
  foco: (page) => page.keyboard.press('Tab'),
  arrastrando: async (page) => {
    await handle(page).hover()
    await page.mouse.down()
    const box = (await page.locator('.sort-row').nth(2).boundingBox())!
    await page.mouse.move(box.x + 20, box.y + box.height / 2, { steps: 4 })
  },
  tomado: async (page) => {
    await handle(page).focus()
    await page.keyboard.press('Space')
  },
  ampliado: (page) => page.getByRole('button', { name: 'Reordenar lista' }).click(),
}

for (const estado of VARIANTS.NebulaSortableList) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulasortablelist-${estado} ${combo.id}`, async ({ page }) => {
      await openVariant(page, 'nebulasortablelist', `nebulasortablelist-${estado}`)
      await applyCombo(page, combo)
      await GESTOS[estado]?.(page)
      await expect(page).toHaveScreenshot(`nebulasortablelist-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
