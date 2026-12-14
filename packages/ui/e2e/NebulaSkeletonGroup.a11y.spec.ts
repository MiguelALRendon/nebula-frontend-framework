import { expect, test } from '@playwright/test'
import { narrowSuite } from './feedbackSuites'
import { openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaskeletongroup', variants: VARIANTS.NebulaSkeletonGroup }

axeSuite(spec)
narrowSuite(spec)

test('@a11y nebulaskeletongroup anuncia la carga en los cuatro diseños', async ({ page }) => {
  for (const variant of spec.variants) {
    const root = await openVariant(page, spec.storyId, `${spec.storyId}-${variant}`)
    const group = root.getByRole('status')
    await expect(group).toHaveAttribute('aria-busy', 'true')
    await expect(group).toHaveText('Cargando')
    await expect(group).toHaveClass(new RegExp(`k-${variant}`))
  }
})

test('@a11y nebulaskeletongroup detiene el brillo con movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-list`)
  const durations = await root.locator('.sk').evaluateAll((elements) => elements.map((element) => parseFloat(getComputedStyle(element).animationDuration)))
  expect(Math.max(...durations)).toBeLessThan(0.001)
})

test('@density nebulaskeletongroup las filas de tabla son menores en compacto', async ({ page }) => {
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-table`)
  const height = () =>
    root
      .locator('.row.body')
      .first()
      .evaluate((element) => element.getBoundingClientRect().height)
  const comfortable = await height()
  await page.evaluate(() => (document.documentElement.dataset.density = 'compact'))
  expect(await height()).toBeLessThan(comfortable)
})
