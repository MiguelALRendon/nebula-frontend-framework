import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { GANTT, openGantt, stateOf } from './ganttSupport'
import { VARIANTS } from './variants'

for (const estado of VARIANTS.NebulaGanttChart.filter((variant) => variant !== 'muchas')) {
  for (const combo of buildMatrix()) {
    test(`@visual ${GANTT}-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openGantt(page, estado, stateOf(estado))
      await applyCombo(page, combo)
      await expect(root).toHaveScreenshot(`${GANTT}-${estado}-${combo.id}.png`, { animations: 'disabled' })
    })
  }
}
