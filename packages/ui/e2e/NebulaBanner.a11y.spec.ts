import { expect, test } from '@playwright/test'
import { feedbackA11ySuite } from './feedbackSuites'
import { openVariant } from './helpers'
import { VARIANTS } from './variants'

feedbackA11ySuite({ storyId: 'nebulabanner', variants: VARIANTS.NebulaBanner }, ['.body'], '.banner > .ic')

test('@a11y nebulabanner queda arriba al desplazar y al cerrarlo desaparece', async ({ page }) => {
  const root = await openVariant(page, 'nebulabanner', 'nebulabanner-fijo')
  const scroller = root.getByRole('region', { name: 'Página de ejemplo' })
  const banner = root.locator('.banner')
  const before = (await banner.boundingBox())!
  await scroller.evaluate((element) => (element.scrollTop = element.scrollHeight))
  const after = (await banner.boundingBox())!
  expect(Math.round(after.y)).toBe(Math.round(before.y))
  expect(
    await banner.evaluate((element) =>
      element.contains(document.elementFromPoint(element.getBoundingClientRect().x + 40, element.getBoundingClientRect().y + 8)),
    ),
  ).toBe(true)
  await banner.getByRole('button', { name: 'Cerrar banner' }).focus()
  await page.keyboard.press('Enter')
  await expect(banner).toHaveCount(0)
})
