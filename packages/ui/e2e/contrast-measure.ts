import type { Locator, Page } from '@playwright/test'
import { parseRgb, worstContrast, type ContrastKind, type Rgb } from '../src/utils/quality/contrast'

const FREEZE_ID = 'a11y-measure-freeze'
const FIELD_CORNER_PX = 3

interface Probe {
  foreground: string
  clip: { x: number; y: number; width: number; height: number }
  band: { x: number; y: number; width: number; height: number; inner: number } | null
}

async function probe(locator: Locator, kind: ContrastKind): Promise<Probe> {
  return locator.evaluate(
    (element, args) => {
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
      const box = element.getBoundingClientRect()
      const left = Math.round(box.x + window.scrollX)
      const top = Math.round(box.y + window.scrollY)
      const rect = {
        x: left,
        y: top,
        width: Math.round(box.x + window.scrollX + box.width) - left,
        height: Math.round(box.y + window.scrollY + box.height) - top,
      }
      const foreground = normalize(args.kind === 'foco' ? style.outlineColor : style.color)
      if (args.kind !== 'foco') {
        const edge = element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement ? args.fieldCorner : 0
        return { foreground, clip: { x: rect.x + edge, y: rect.y + edge, width: rect.width - edge * 2, height: rect.height - edge * 2 }, band: null }
      }
      const offset = parseFloat(style.outlineOffset)
      const width = parseFloat(style.outlineWidth)
      const reach = Math.ceil(offset + width)
      return {
        foreground,
        clip: { x: rect.x - reach, y: rect.y - reach, width: rect.width + reach * 2, height: rect.height + reach * 2 },
        band: { x: reach, y: reach, width: rect.width, height: rect.height, inner: Math.floor(offset) },
      }
    },
    { kind, fieldCorner: FIELD_CORNER_PX },
  )
}

async function freeze(page: Page): Promise<void> {
  await page.evaluate((id) => {
    const style = document.createElement('style')
    style.id = id
    style.textContent =
      '*, *::before, *::after { color: transparent !important; outline-color: transparent !important; text-shadow: none !important; transition: none !important; }'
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

type Ring = { pad: number; radius: number; offset: number; width: number }
type SampleJob = { kind: 'band'; area: Probe['band'] } | { kind: 'ring'; ring: Ring }

async function samplePixels(page: Page, png: Buffer, job: SampleJob): Promise<Rgb[]> {
  const packed = await page.evaluate(
    async ({ data, job: work }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width
      canvas.height = image.height
      const context = canvas.getContext('2d', { willReadFrequently: true })!
      context.drawImage(image, 0, 0)
      const pack = (r: number, g: number, b: number) => (r << 16) | (g << 8) | b
      if (work.kind === 'ring') {
        const { pad, radius, offset, width } = work.ring
        const colors: number[] = []
        for (let degrees = 0; degrees < 360; degrees += 1) {
          for (let depth = offset + 0.5; depth <= offset + width - 0.5; depth += 0.5) {
            const x = Math.floor(pad + radius + (radius + depth) * Math.cos((degrees * Math.PI) / 180))
            const y = Math.floor(pad + radius + (radius + depth) * Math.sin((degrees * Math.PI) / 180))
            const [r, g, b] = context.getImageData(x, y, 1, 1).data
            colors.push(pack(r, g, b))
          }
        }
        return colors
      }
      const area = work.area
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
      const seen = new Set<number>()
      for (let y = 0; y < canvas.height; y += 1) {
        for (let x = 0; x < canvas.width; x += 1) {
          if (area) {
            const outer = x < area.x - area.inner || x >= area.x + area.width + area.inner || y < area.y - area.inner || y >= area.y + area.height + area.inner
            if (!outer) continue
          }
          const index = (y * canvas.width + x) * 4
          seen.add(pack(pixels[index], pixels[index + 1], pixels[index + 2]))
        }
      }
      return [...seen]
    },
    { data: png.toString('base64'), job },
  )
  return packed.map((value) => [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const)
}

export async function measureContrast(page: Page, locator: Locator, kind: ContrastKind): Promise<number> {
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  const measured = await probe(locator, kind)
  const foreground = parseRgb(measured.foreground)
  if (!foreground) throw new Error(`Color no medible: ${measured.foreground}`)
  await freeze(page)
  try {
    const png = await page.screenshot({ clip: measured.clip, scale: 'css', fullPage: true })
    return worstContrast(foreground, await samplePixels(page, png, { kind: 'band', area: measured.band }))
  } finally {
    await unfreeze(page)
  }
}

export async function measureCircleRing(page: Page, locator: Locator): Promise<number> {
  const ring = await locator.evaluate((element) => {
    const style = getComputedStyle(element)
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x, y, size: width, height, color: style.outlineColor, offset: parseFloat(style.outlineOffset), width: parseFloat(style.outlineWidth) }
  })
  if (ring.size !== ring.height) throw new Error('Solo se miden anillos de controles circulares.')
  const foreground = parseRgb(ring.color)
  if (!foreground) throw new Error(`Color no medible: ${ring.color}`)
  const pad = Math.max(0, Math.ceil(ring.offset + ring.width)) + 1
  await freeze(page)
  try {
    const clip = { x: ring.x - pad, y: ring.y - pad, width: ring.size + pad * 2, height: ring.size + pad * 2 }
    const png = await page.screenshot({ clip, scale: 'css' })
    return worstContrast(
      foreground,
      await samplePixels(page, png, { kind: 'ring', ring: { pad, radius: ring.size / 2, offset: ring.offset, width: ring.width } }),
    )
  } finally {
    await unfreeze(page)
  }
}
