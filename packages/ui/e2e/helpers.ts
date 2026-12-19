import { expect, type Locator, type Page } from '@playwright/test'
import { applyCombo, buildMatrix } from './matrix'

export type Gesture = 'none' | 'hover' | 'press' | 'focus' | 'click'

export const MIN_TOUCH_PX = 24
export const MOBILE_WIDTH = 360
export const REDUCED_MS = 0.01
export const sandboxUrl = (storyId: string, variantId: string): string => `/__sandbox.html?storyId=${storyId}&variantId=${variantId}`

export async function openVariant(page: Page, storyId: string, variantId: string): Promise<Locator> {
  await page.goto(sandboxUrl(storyId, variantId))
  const root = page.getByTestId('story-root')
  await expect(root).toBeVisible()
  return root
}

export async function perform(page: Page, root: Locator, target: string, gesture: Gesture): Promise<void> {
  if (gesture === 'none') return
  if (gesture === 'focus') {
    await page.keyboard.press('Tab')
    return
  }
  if (gesture === 'click') {
    await root.locator(target).first().click()
    return
  }
  await root.locator(target).first().hover()
  if (gesture === 'press') await page.mouse.down()
}

export function collectErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}

export async function sizesOf(locator: Locator): Promise<{ width: number; height: number }[]> {
  return locator.evaluateAll((elements) =>
    elements.map((element) => {
      const rect = element.getBoundingClientRect()
      return { width: rect.width, height: rect.height }
    }),
  )
}

export function densityCombos() {
  return buildMatrix().filter((combo) => combo.theme === 'light' && combo.motion === 'normal')
}

export async function longestTransitionMs(locator: Locator): Promise<number> {
  return locator.first().evaluate((element) => {
    const durations = getComputedStyle(element)
      .transitionDuration.split(',')
      .map((value) => {
        const text = value.trim()
        return text.endsWith('ms') ? parseFloat(text) : parseFloat(text) * 1000
      })
    return Math.max(...durations)
  })
}

export { applyCombo, buildMatrix }

export async function dialogFor(field: Locator): Promise<Locator> {
  await expect(field).toHaveAttribute('aria-controls', /\S+/)
  const id = (await field.getAttribute('aria-controls'))!
  return field.page().locator(`[id="${id}"]`)
}

export async function settled(locator: Locator): Promise<void> {
  await expect(locator).toBeVisible()
  let previous = ''
  await expect
    .poll(async () => {
      const box = await locator.boundingBox()
      const current = JSON.stringify(box)
      const stable = current === previous
      previous = current
      return stable
    })
    .toBe(true)
}

export async function placeAtBottom(page: Page, root: Locator, trigger: Locator): Promise<void> {
  await root.evaluate((element) => (element.style.paddingTop = '400px'))
  const box = (await trigger.boundingBox())!
  await page.setViewportSize({ width: 800, height: Math.ceil(box.y + box.height) + 16 })
}

export async function expectLongLabelFits(control: Locator, width: number): Promise<void> {
  const label = control.locator('.btn-label')
  await label.evaluate((element) => (element.firstChild!.textContent = 'Desincronizacionmasivadecomprobantesfiscales'))
  const outer = (await control.boundingBox())!
  const inner = (await label.boundingBox())!
  expect(outer.x + outer.width).toBeLessThanOrEqual(width)
  expect(inner.x).toBeGreaterThanOrEqual(outer.x)
  expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width)
  expect(inner.y).toBeGreaterThanOrEqual(outer.y)
  expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height)
}

export const MIN_FPS = 55
export const FPS_DURATION_MS = 2000

export async function measureFps(page: Page, label: string, drive: (step: number) => Promise<void>): Promise<number> {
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
  while (Date.now() - startedAt < FPS_DURATION_MS) {
    await drive(step)
    step += 1
  }
  const elapsed = Date.now() - startedAt
  const frames = await page.evaluate(() => {
    const counter = (window as unknown as { __fps: { frames: number; running: boolean } }).__fps
    counter.running = false
    return counter.frames
  })
  const fps = (frames * 1000) / elapsed
  console.log(`${label}: ${fps.toFixed(1)} fps medios (${frames} cuadros en ${elapsed} ms)`)
  expect(fps).toBeGreaterThanOrEqual(MIN_FPS)
  return fps
}
