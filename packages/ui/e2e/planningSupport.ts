import { expect, type Locator, type Page } from '@playwright/test'
import { openVariant } from './helpers'
import { compositeOver, contrastRatio, parseRgb, type Rgb } from '../src/utils/quality/contrast'

export const SCHEDULER = 'nebularesourcescheduler'
export const ORG = 'nebulaorgchart'

export async function openScheduler(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, SCHEDULER, `${SCHEDULER}-${variant}`)
  await expect(root.locator(variant === 'vacio' ? '.empty' : '[role="grid"]')).toBeVisible()
  return root
}

export async function openOrg(page: Page, variant: string): Promise<Locator> {
  const root = await openVariant(page, ORG, `${ORG}-${variant}`)
  await expect(root.locator(variant === 'vacio' ? '.empty' : '[role="tree"]')).toBeVisible()
  return root
}

export function opaque(css: string, under: Rgb): Rgb {
  const parsed = parseRgb(css)
  expect(parsed, css).not.toBeNull()
  return compositeOver(parsed!, under)
}

export const ratio = (foreground: Rgb, background: Rgb): number => contrastRatio(foreground, background)

export async function colors(locator: Locator, pseudo?: string): Promise<Record<string, string>> {
  return locator.evaluate((element, which) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    const normalize = (css: string): string => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = css
      context.fillRect(0, 0, 1, 1)
      const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
      return `rgba(${r}, ${g}, ${b}, ${a / 255})`
    }
    const style = getComputedStyle(element, which ?? null)
    const ring = /(rgba?\([^)]*\))[^,]*inset/.exec(style.boxShadow)
    return {
      background: normalize(style.backgroundColor),
      border: normalize(style.borderTopColor),
      borderLeft: normalize(style.borderLeftColor),
      ring: ring ? normalize(ring[1]) : '',
    }
  }, pseudo)
}

export async function expectRingOver(locator: Locator, board: Locator, focused: Locator = locator): Promise<void> {
  await expect(focused).toBeFocused()
  const ring = await locator.evaluate((element) => {
    const style = getComputedStyle(element)
    return { style: style.outlineStyle, width: Number.parseFloat(style.outlineWidth), color: style.outlineColor }
  })
  expect(ring.style).toBe('solid')
  expect(ring.width).toBeGreaterThanOrEqual(2)
  const surface = opaque((await colors(board)).background, [255, 255, 255])
  const measured = ratio(opaque(ring.color, surface), surface)
  expect(measured, `anillo de foco ${measured.toFixed(2)}`).toBeGreaterThanOrEqual(3)
}
