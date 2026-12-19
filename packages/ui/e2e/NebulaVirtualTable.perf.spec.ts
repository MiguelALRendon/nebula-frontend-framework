import { expect, test } from '@playwright/test'
import { openVirtual } from './tablesSupport'

const MIN_FPS = 55
const DURATION_MS = 2000

test('@fps nebulavirtualtable-diez-mil mantiene la fluidez al desplazar 10 000 filas', async ({ page }) => {
  const root = await openVirtual(page, 'diez-mil')
  const scroller = root.locator('.scroller')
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
    await scroller.evaluate((element, index) => {
      element.scrollTop = (index * 97) % (element.scrollHeight - element.clientHeight)
    }, step)
    await page.waitForTimeout(16)
    step += 1
  }

  const elapsed = Date.now() - startedAt
  const frames = await page.evaluate(() => {
    const counter = (window as unknown as { __fps: { frames: number; running: boolean } }).__fps
    counter.running = false
    return counter.frames
  })
  const fps = (frames * 1000) / elapsed
  console.log(`nebulavirtualtable-diez-mil: ${fps.toFixed(1)} fps medios (${frames} cuadros en ${elapsed} ms)`)
  expect(fps).toBeGreaterThanOrEqual(MIN_FPS)
  expect(await root.locator('.item').count()).toBeLessThanOrEqual(30)
})
