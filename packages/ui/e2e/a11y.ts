import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { applyCombo, type Combo } from './matrix'
import { parseRgb, worstContrast, type ContrastKind, type Rgb } from '../src/utils/quality/contrast'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const STORY_ROOT = '[data-testid="story-root"]'
const FREEZE_ID = 'a11y-measure-freeze'

export interface AuditResult {
  violations: { id: string; nodes: number }[]
  contrastIncomplete: number
}

export async function auditStory(page: Page, storyUrl: string, combo?: Combo): Promise<AuditResult> {
  await page.goto(storyUrl)
  await page.locator(STORY_ROOT).waitFor()
  if (combo) await applyCombo(page, combo)
  const results = await new AxeBuilder({ page }).include(STORY_ROOT).withTags(WCAG_TAGS).analyze()
  return {
    violations: results.violations.map((violation) => ({ id: violation.id, nodes: violation.nodes.length })),
    contrastIncomplete: results.incomplete.filter((item) => item.id === 'color-contrast').reduce((sum, item) => sum + item.nodes.length, 0),
  }
}

export function auditFailures(result: AuditResult, contrastMeasured: boolean): string[] {
  const failures = result.violations.map((violation) => `${violation.id} (${violation.nodes})`)
  if (result.contrastIncomplete > 0 && !contrastMeasured) failures.push(`color-contrast incompleto (${result.contrastIncomplete})`)
  return failures
}

interface Probe {
  foreground: string
  clip: { x: number; y: number; width: number; height: number }
  band: { x: number; y: number; width: number; height: number; inner: number } | null
}

async function probe(locator: Locator, kind: ContrastKind): Promise<Probe> {
  return locator.evaluate((element, args) => {
    const style = getComputedStyle(element)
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
    const rect = element.getBoundingClientRect()
    const foreground = normalize(args.kind === 'foco' ? style.outlineColor : style.color)
    if (args.kind !== 'foco') {
      return { foreground, clip: { x: rect.x, y: rect.y, width: rect.width, height: rect.height }, band: null }
    }
    const offset = parseFloat(style.outlineOffset)
    const width = parseFloat(style.outlineWidth)
    const reach = Math.ceil(offset + width)
    return {
      foreground,
      clip: { x: rect.x - reach, y: rect.y - reach, width: rect.width + reach * 2, height: rect.height + reach * 2 },
      band: { x: reach, y: reach, width: rect.width, height: rect.height, inner: Math.floor(offset) },
    }
  }, { kind })
}

async function freeze(page: Page): Promise<void> {
  await page.evaluate((id) => {
    const style = document.createElement('style')
    style.id = id
    style.textContent = '*, *::before, *::after { color: transparent !important; outline-color: transparent !important; text-shadow: none !important; transition: none !important; }'
    document.head.append(style)
  }, FREEZE_ID)
}

async function unfreeze(page: Page): Promise<void> {
  await page.evaluate((id) => {
    const style = document.getElementById(id)
    if (!style) return
    style.textContent = '*, *::before, *::after { transition: none !important; }'
    void document.body.offsetHeight
    getComputedStyle(document.body).color
    style.remove()
  }, FREEZE_ID)
}

async function backgroundColors(page: Page, png: Buffer, band: Probe['band']): Promise<Rgb[]> {
  const colors = await page.evaluate(async ({ data, area }) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    context.drawImage(image, 0, 0)
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
    const seen = new Set<number>()
    for (let y = 0; y < canvas.height; y += 1) {
      for (let x = 0; x < canvas.width; x += 1) {
        if (area) {
          const outer = x < area.x - area.inner || x >= area.x + area.width + area.inner || y < area.y - area.inner || y >= area.y + area.height + area.inner
          if (!outer) continue
        }
        const index = (y * canvas.width + x) * 4
        seen.add((pixels[index] << 16) | (pixels[index + 1] << 8) | pixels[index + 2])
      }
    }
    return [...seen]
  }, { data: png.toString('base64'), area: band })
  return colors.map((value) => [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const)
}

export async function measureContrast(page: Page, locator: Locator, kind: ContrastKind): Promise<number> {
  const measured = await probe(locator, kind)
  const foreground = parseRgb(measured.foreground)
  if (!foreground) throw new Error(`Color no medible: ${measured.foreground}`)
  await freeze(page)
  try {
    const png = await page.screenshot({ clip: measured.clip })
    return worstContrast(foreground, await backgroundColors(page, png, measured.band))
  } finally {
    await unfreeze(page)
  }
}
