import { parseBlocks } from './density-css'
import { TONES } from './status-catalog'

export type Theme = 'light' | 'dark'
export interface Color {
  rgb: [number, number, number]
  alpha: number
}
export interface Measure {
  theme: Theme
  tone: string
  pair: 'fg' | 'ic'
  under: string
  ratio: number
}

export const THEMES: Theme[] = ['light', 'dark']
export const SURFACES = ['--bg', '--surface', '--card', '--card-sunken']
export const THRESHOLDS = { fg: 4.5, ic: 3 }

export function themeTokens(css: string, theme: Theme): Map<string, string> {
  const wanted = [':root', `[data-theme='${theme}']`]
  return new Map(
    parseBlocks(css)
      .filter((block) => block.selectors.some((s) => wanted.includes(s)))
      .flatMap((block) => block.declarations),
  )
}

export function parseColor(value: string, tokens: Map<string, string> = new Map()): Color {
  const resolved = value.replace(/var\((--[\w-]+)\)/g, (_, name: string) => {
    const found = tokens.get(name)
    if (found === undefined) throw new Error(`token sin declarar: ${name}`)
    return found
  })
  const hex = resolved.match(/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
  if (hex) return { rgb: [parseInt(hex[1], 16) / 255, parseInt(hex[2], 16) / 255, parseInt(hex[3], 16) / 255], alpha: 1 }
  const hsl = resolved.match(/^hsl\(\s*([\d.]+)\s+([\d.]+)%\s+([\d.]+)%\s*(?:\/\s*([\d.]+)\s*)?\)$/)
  if (!hsl) throw new Error(`color no reconocido: ${resolved}`)
  const [hue, saturation, light] = [Number(hsl[1]), Number(hsl[2]) / 100, Number(hsl[3]) / 100]
  const channel = (n: number) => {
    const k = (n + hue / 30) % 12
    return light - saturation * Math.min(light, 1 - light) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return { rgb: [channel(0), channel(8), channel(4)], alpha: hsl[4] === undefined ? 1 : Number(hsl[4]) }
}

export function over(top: Color, bottom: Color): Color {
  return { rgb: top.rgb.map((c, i) => c * top.alpha + bottom.rgb[i] * (1 - top.alpha)) as Color['rgb'], alpha: 1 }
}

function luminance({ rgb }: Color): number {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(first: Color, second: Color): number {
  const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a)
  return (high + 0.05) / (low + 0.05)
}

export function toneContrast(css: string): Measure[] {
  return THEMES.flatMap((theme) => {
    const tokens = themeTokens(css, theme)
    const read = (name: string) => {
      const value = tokens.get(name)
      if (value === undefined) throw new Error(`token sin declarar: ${name}`)
      return parseColor(value, tokens)
    }
    return TONES.flatMap((tone) =>
      SURFACES.flatMap((under) => {
        const background = over(read(`--${tone}-bg`), read(under))
        return (['fg', 'ic'] as const).map((pair) => ({
          theme,
          tone,
          pair,
          under,
          ratio: contrastRatio(over(read(`--${tone}-${pair}`), background), background),
        }))
      }),
    )
  })
}

export const contrastViolations = (css: string) =>
  toneContrast(css)
    .filter((m) => m.ratio < THRESHOLDS[m.pair])
    .map((m) => `${m.theme} ${m.tone} ${m.pair} ${m.under}`)
