import { expect, test } from '@playwright/test'
import { measureFps } from './helpers'
import { openVirtual } from './tablesSupport'

test('@fps nebulavirtualtable-diez-mil mantiene la fluidez al desplazar 10 000 filas', async ({ page }) => {
  const root = await openVirtual(page, 'diez-mil')
  const scroller = root.locator('.scroller')
  await measureFps(page, 'nebulavirtualtable-diez-mil', async (step) => {
    await scroller.evaluate((element, index) => {
      element.scrollTop = (index * 97) % (element.scrollHeight - element.clientHeight)
    }, step)
    await page.waitForTimeout(16)
  })
  expect(await root.locator('.item').count()).toBeLessThanOrEqual(30)
})
