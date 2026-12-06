import { expect, test } from '@playwright/test'

const MIN_FPS = 55
const DURATION_MS = 2000

test('@fps nbutton-reposo mantiene la fluidez durante hover, presionado y cambio de tema', async ({ page }) => {
  await page.goto('/__sandbox.html?storyId=nbutton&variantId=nbutton-reposo')
  const root = page.getByTestId('story-root')
  await expect(root).toBeVisible()
  const button = root.locator('.btn').first()
  const box = await button.boundingBox()
  expect(box).not.toBeNull()
  const x = box!.x + box!.width / 2
  const y = box!.y + box!.height / 2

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
    await page.mouse.move(x, y)
    if (step % 2 === 0) await page.mouse.down()
    else await page.mouse.up()
    await page.evaluate((index) => {
      document.documentElement.dataset.theme = index % 4 < 2 ? 'dark' : 'light'
    }, step)
    await page.waitForTimeout(60)
    step += 1
  }
  await page.mouse.up()

  const elapsed = Date.now() - startedAt
  const frames = await page.evaluate(() => {
    const counter = (window as unknown as { __fps: { frames: number; running: boolean } }).__fps
    counter.running = false
    return counter.frames
  })
  const fps = (frames * 1000) / elapsed
  console.log(`nbutton-reposo: ${fps.toFixed(1)} fps medios (${frames} cuadros en ${elapsed} ms)`)
  expect(fps).toBeGreaterThanOrEqual(MIN_FPS)
})
