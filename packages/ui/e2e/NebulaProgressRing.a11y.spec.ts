import { expect, test } from '@playwright/test'
import { contrastRatio, parseRgb, type Rgb } from '../src/utils/quality/contrast'
import { expectContrast } from './a11y-checks'
import { narrowSuite } from './feedbackSuites'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'

const spec = { storyId: 'nebulaprogressring', variants: VARIANTS.NebulaProgressRing }

axeSuite(spec)
narrowSuite(spec)

const rgb = (css: string): Rgb => {
  const color = parseRgb(css)!
  return [color.r, color.g, color.b]
}

for (const combo of buildMatrix()) {
  test(`@a11y nebulaprogressring contraste del valor y del arco en los cuatro tonos ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, spec.storyId, `${spec.storyId}-tonos`)
    await applyCombo(page, combo)
    await expectContrast(page, root.locator('.value'), 'texto', 4)
    const surface = await root.evaluate((element) => getComputedStyle(element).backgroundColor)
    const strokes = await root.locator('.arc').evaluateAll((elements) => elements.map((element) => getComputedStyle(element).stroke))
    expect(strokes).toHaveLength(4)
    for (const stroke of strokes) expect(contrastRatio(rgb(stroke), rgb(surface)), stroke).toBeGreaterThanOrEqual(3)
  })
}

test('@a11y nebulaprogressring muestra el valor al centro, medio arco y recorta a 100', async ({ page }) => {
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-cincuenta`)
  const ring = root.getByRole('progressbar', { name: 'Progreso' })
  await expect(ring).toHaveAttribute('aria-valuenow', '50')
  await expect(ring.locator('.value')).toHaveText(/^50\s?%$/)
  await expect(ring.locator('.arc')).toHaveAttribute('stroke-dasharray', '50 100')
  await root.getByRole('button', { name: 'Subir a 150' }).click()
  await expect(ring).toHaveAttribute('aria-valuenow', '100')
  await expect(ring.locator('.value')).toHaveText(/^100\s?%$/)
})

test('@a11y nebulaprogressring no anima el arco con movimiento reducido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-cincuenta`)
  const duration = await root.locator('.arc').evaluate((element) => parseFloat(getComputedStyle(element).transitionDuration))
  expect(duration).toBeLessThan(0.001)
})

test('@density nebulaprogressring es menor en compacto', async ({ page }) => {
  const root = await openVariant(page, spec.storyId, `${spec.storyId}-cien`)
  const width = () => root.locator('.ring').evaluate((element) => element.getBoundingClientRect().width)
  const comfortable = await width()
  await page.evaluate(() => (document.documentElement.dataset.density = 'compact'))
  expect(await width()).toBeLessThan(comfortable)
})
