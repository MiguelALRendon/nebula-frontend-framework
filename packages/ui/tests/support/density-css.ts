export type Mode = 'comfortable' | 'compact'

export const MODES: Mode[] = ['comfortable', 'compact']
export const REDUCED_TOKENS = ['--h-control', '--h-control-sm', '--h-control-lg', '--h-row', '--sp-2', '--sp-3', '--sp-4', '--sp-5', '--sp-6']
export const COMPONENT_TOKENS = [
  '--h-badge',
  '--h-badge-sm',
  '--h-bar',
  '--h-bar-thick',
  '--h-option',
  '--h-seg',
  '--avatar-size',
  '--loader-size',
  '--sw-w',
  '--sw-h',
  '--check-size',
  '--day-size',
  '--spark-w',
  '--spark-h',
  '--chart-h',
  '--chart-area-h',
  '--donut-size',
]
export const COMPONENT_TARGETS = ['--h-option', '--h-seg', '--sw-w', '--sw-h', '--check-size', '--day-size']
export const TARGET_TOKENS = ['--tap', '--h-control-sm', '--h-control', '--h-control-lg', '--h-row', ...COMPONENT_TARGETS]
export const MIN_TARGET = 24

export interface Block {
  selectors: string[]
  declarations: [string, string][]
}

export function parseBlocks(css: string): Block[] {
  return [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selectors: selector.split(',').map((part) => part.trim()),
    declarations: body
      .split(';')
      .filter((line) => line.includes(':'))
      .map((line) => {
        const at = line.indexOf(':')
        return [line.slice(0, at).trim(), line.slice(at + 1).trim()] as [string, string]
      }),
  }))
}

export function tokensFor(css: string, mode: Mode): Map<string, string> {
  const applies = mode === 'compact' ? [':root', "[data-density='compact']"] : [':root']
  return new Map(
    parseBlocks(css)
      .filter((block) => block.selectors.some((s) => applies.includes(s)))
      .flatMap((block) => block.declarations),
  )
}

export function px(tokens: Map<string, string>, name: string): number {
  const match = tokens.get(name)?.match(/^(\d+(?:\.\d+)?)px$/)
  if (!match) throw new Error(`${name} no declara una medida en px: ${tokens.get(name)}`)
  return Number(match[1])
}

export function targetViolations(css: string): string[] {
  return MODES.flatMap((mode) => {
    const tokens = tokensFor(css, mode)
    return TARGET_TOKENS.filter((name) => px(tokens, name) < MIN_TARGET).map((name) => `${mode} ${name}`)
  })
}

export function demandsOf44(css: string): string[] {
  const declarations = parseBlocks(css).flatMap((block) => block.declarations)
  return declarations
    .filter(([name, value]) => /^(--.*(tap|target|min).*|min-height|min-width|min-block-size|min-inline-size)$/.test(name) && /(^|\s)44px\b/.test(value))
    .map(([name]) => name)
}
