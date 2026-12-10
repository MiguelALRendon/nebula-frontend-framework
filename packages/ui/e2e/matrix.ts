import type { Page } from '@playwright/test'
import { buildMatrix, type Combo } from '../src/utils/quality/matrix'

export { buildMatrix }
export type { Combo }

export async function applyCombo(page: Page, combo: Combo): Promise<void> {
  await page.emulateMedia({ reducedMotion: combo.motion === 'reduce' ? 'reduce' : 'no-preference' })
  await page.evaluate(({ theme, density, motion }) => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.dataset.density = density
    if (motion === 'reduce') root.dataset.motion = 'reduce'
    else delete root.dataset.motion
  }, combo)
  await page.evaluate(() => Promise.allSettled(document.getAnimations().filter((animation) => animation instanceof CSSTransition).map((animation) => animation.finished)))
}
