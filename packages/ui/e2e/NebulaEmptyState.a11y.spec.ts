import { expect, test } from '@playwright/test'
import { expectContrast } from './a11y-checks'
import { applyCombo, buildMatrix, openVariant } from './helpers'
import { axeSuite } from './suites'
import { VARIANTS } from './variants'
import { contrastRatio, parseRgb } from '../src/utils/quality/contrast'

const ID = 'nebulaemptystate'

axeSuite({ storyId: ID, variants: VARIANTS.NebulaEmptyState })

for (const estado of VARIANTS.NebulaEmptyState) {
  for (const combo of buildMatrix()) {
    test(`@a11y ${ID}-${estado} contraste de texto e ilustracion ${combo.id}`, async ({ page }) => {
      const root = await openVariant(page, ID, `${ID}-${estado}`)
      await applyCombo(page, combo)
      await expectContrast(page, root.locator('.title'), 'texto', 1)
      await expectContrast(page, root.locator('.description'), 'texto', 1)
      const colors = await root.locator('.line').evaluateAll((lines) =>
        lines.map((line) => {
          const canvas = document.createElement('canvas').getContext('2d')!
          const rgb = (css: string) => {
            canvas.clearRect(0, 0, 1, 1)
            canvas.fillStyle = css
            canvas.fillRect(0, 0, 1, 1)
            const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data
            return `rgb(${r}, ${g}, ${b})`
          }
          return { stroke: rgb(getComputedStyle(line).stroke), surface: rgb(getComputedStyle(line.closest('[data-testid="story-root"]')!).backgroundColor) }
        }),
      )
      expect(colors.length).toBeGreaterThan(0)
      for (const { stroke, surface } of colors) {
        const [foreground, background] = [parseRgb(stroke)!, parseRgb(surface)!]
        expect(contrastRatio([foreground.r, foreground.g, foreground.b], [background.r, background.g, background.b])).toBeGreaterThanOrEqual(3)
      }
    })
  }
}

for (const combo of buildMatrix().filter((item) => item.motion === 'reduce')) {
  test(`@a11y ${ID} movimiento reducido deja el dibujo completo ${combo.id}`, async ({ page }) => {
    const root = await openVariant(page, ID, `${ID}-vacia`)
    await applyCombo(page, combo)
    const state = await root.locator('.line, .halo').evaluateAll((shapes) =>
      shapes.map((shape) => {
        const style = getComputedStyle(shape)
        return { duration: parseFloat(style.animationDuration), offset: parseFloat(style.strokeDashoffset) }
      }),
    )
    for (const shape of state) {
      expect(shape.duration).toBeLessThanOrEqual(0.001)
      expect(shape.offset).toBe(0)
    }
  })
}
