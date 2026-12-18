import { expect, test } from '@playwright/test'

const MIN_FPS = 55
const DURATION_MS = 2000
const STEP_MS = 40

test('@fps nebulalinechart-ocho-series mantiene la fluidez al recorrer el cursor', async ({ page }) => {
  await page.goto('/__sandbox.html?storyId=nebulalinechart&variantId=nebulalinechart-ocho-series')
  const root = page.getByTestId('story-root')
  await expect(root).toBeVisible()
  const box = (await root.locator('svg.chart-svg').boundingBox())!
  await page.evaluate(() => {
    const counter = { frames: 0, running: true }
    ;(window as unknown as { __fps: typeof counter }).__fps = counter
    const tick = () => {
      if (!counter.running) return
      counter.frames += 1
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })

  const startedAt = Date.now()
  let step = 0
  while (Date.now() - startedAt < DURATION_MS) {
    await page.mouse.move(box.x + ((step * 37) % box.width), box.y + box.height / 2)
    await page.waitForTimeout(STEP_MS)
    step += 1
  }
  const elapsed = Date.now() - startedAt
  const frames = await page.evaluate(() => {
    const counter = (window as unknown as { __fps: { frames: number; running: boolean } }).__fps
    counter.running = false
    return counter.frames
  })
  const fps = (frames * 1000) / elapsed
  console.log(`nebulalinechart-ocho-series: ${fps.toFixed(1)} fps medios (${frames} cuadros en ${elapsed} ms)`)
  expect(fps).toBeGreaterThanOrEqual(MIN_FPS)
})
