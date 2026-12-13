export type Rgb = readonly [number, number, number]
export interface Rgba {
  r: number
  g: number
  b: number
  a: number
}
export type ContrastKind = 'texto' | 'icono' | 'foco'

export const MIN_TEXT_RATIO = 4.5
export const MIN_CONTROL_RATIO = 3

const CHANNEL = '(\\d+(?:\\.\\d+)?)'
const RGB_PATTERN = new RegExp(`^rgba?\\(\\s*${CHANNEL}[\\s,]+${CHANNEL}[\\s,]+${CHANNEL}(?:\\s*[,/]\\s*${CHANNEL}(%?))?\\s*\\)$`)

export function parseRgb(css: string): Rgba | null {
  const match = RGB_PATTERN.exec(css.trim())
  if (!match) return null
  const [r, g, b] = [match[1], match[2], match[3]].map(Number)
  if ([r, g, b].some((channel) => channel > 255)) return null
  const alpha = match[4] === undefined ? 1 : match[5] === '%' ? Number(match[4]) / 100 : Number(match[4])
  if (alpha > 1) return null
  return { r, g, b, a: alpha }
}

const linear = (channel: number): number => {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance([r, g, b]: Rgb): number {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

export function contrastRatio(first: Rgb, second: Rgb): number {
  const [light, dark] = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a)
  return (light + 0.05) / (dark + 0.05)
}

export function requiredRatio(kind: ContrastKind): number {
  return kind === 'texto' ? MIN_TEXT_RATIO : MIN_CONTROL_RATIO
}

export function meetsContrast(ratio: number, kind: ContrastKind): boolean {
  return ratio >= requiredRatio(kind)
}

export function compositeOver(foreground: Rgba, background: Rgb): Rgb {
  const mix = (front: number, back: number): number => front * foreground.a + back * (1 - foreground.a)
  return [mix(foreground.r, background[0]), mix(foreground.g, background[1]), mix(foreground.b, background[2])]
}

export function worstContrast(foreground: Rgba, backgrounds: readonly Rgb[]): number {
  if (backgrounds.length === 0) throw new Error('No hay pixeles de fondo que medir.')
  return backgrounds.reduce((worst, background) => Math.min(worst, contrastRatio(compositeOver(foreground, background), background)), Infinity)
}
