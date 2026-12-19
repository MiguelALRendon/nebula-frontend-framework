import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openOrg, ORG } from './planningSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaOrgChart.filter((variant) => variant !== 'muchas')) {
  for (const combo of buildMatrix()) {
    test(`@visual ${ORG}-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openOrg(page, estado)
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`${ORG}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
