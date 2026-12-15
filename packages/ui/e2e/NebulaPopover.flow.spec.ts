import { expect, test } from '@playwright/test'
import { openPopover } from './overlayOpeners'

for (const [variant, side] of [
  ['cerrado', 'bottom'],
  ['volteado', 'top'],
] as const) {
  test(`@flow nebulapopover-${variant} se abre hacia ${side}`, async ({ page }) => {
    const popover = await openPopover(page, variant)
    const trigger = (await page.getByRole('button', { name: 'Ver detalle' }).boundingBox())!
    const box = (await popover.boundingBox())!
    if (side === 'bottom') expect(box.y).toBeGreaterThanOrEqual(trigger.y + trigger.height)
    else expect(box.y + box.height).toBeLessThanOrEqual(trigger.y + 1)
  })
}

test('@flow nebulapopover pulsar fuera la cierra sin devolver el foco al disparador', async ({ page }) => {
  const popover = await openPopover(page, 'cerrado')
  await page.mouse.click(5, 5)
  await expect(popover).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Ver detalle' })).not.toBeFocused()
})
