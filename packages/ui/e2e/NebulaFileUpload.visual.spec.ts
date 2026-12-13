import { expect, test } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'
import { openVariant, perform, type Gesture } from './helpers'
import { VARIANTS } from './variants'

const ESTADOS: readonly string[] = VARIANTS.NebulaFileUpload
const GESTOS: Record<string, [Gesture, string]> = { hover: ['hover', '.fu-choose'], presionado: ['press', '.fu-choose'], foco: ['focus', ''] }

for (const estado of ESTADOS) {
  for (const combo of buildMatrix()) {
    test(`@visual nebulafileupload-${estado} ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, 'nebulafileupload', `nebulafileupload-${estado}`)
      await applyCombo(page, combo)
      if (estado === 'arrastrando') await root.locator('.fu-zone').dispatchEvent('dragenter')
      if (estado === 'rechazo') {
        await root.locator('.fu-zone').evaluate((zone) => {
          const data = new DataTransfer()
          data.items.add(new File(['x'], 'foto.gif', { type: 'image/gif' }))
          data.items.add(new File(['x'], 'macro.exe'))
          zone.dispatchEvent(new DragEvent('drop', { dataTransfer: data, bubbles: true, cancelable: true }))
        })
        await expect(root.getByRole('alert')).toBeVisible()
      }
      const [gesture, target] = GESTOS[estado] ?? ['none', '']
      await perform(page, root, target, gesture)
      await page.evaluate(() =>
        Promise.allSettled(
          document
            .getAnimations()
            .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
            .map((animation) => animation.finished),
        ),
      )
      await expect(root).toHaveScreenshot(`nebulafileupload-${estado}-${combo.id}.png`)
    })
  }
}
