export const THEMES = ['light', 'dark'] as const
export const DENSITIES = ['comfortable', 'compact'] as const
export const MOTIONS = ['normal', 'reduce'] as const

export interface Combo {
  id: string
  theme: (typeof THEMES)[number]
  density: (typeof DENSITIES)[number]
  motion: (typeof MOTIONS)[number]
}

export function buildMatrix(): Combo[] {
  return THEMES.flatMap((theme) =>
    DENSITIES.flatMap((density) => MOTIONS.map((motion) => ({ id: `${theme}-${density}-${motion}`, theme, density, motion }))),
  )
}

export function isCompleteMatrix(combos: readonly Combo[]): boolean {
  const expected = buildMatrix()
  if (combos.length !== expected.length) return false
  const ids = new Set(combos.map((combo) => combo.id))
  return expected.every((combo) => ids.has(combo.id))
}

const IMPORTS_MATRIX = /from\s*['"]\.\/matrix['"]/
const CALLS_BUILD_MATRIX = /\bbuildMatrix\s*\(/

export function missingMatrixSpecs(stories: readonly string[], specs: ReadonlyMap<string, string | undefined>): string[] {
  return stories.filter((story) => {
    const source = specs.get(story) ?? ''
    return !IMPORTS_MATRIX.test(source) || !CALLS_BUILD_MATRIX.test(source)
  })
}

export function specPathFor(storyPath: string): string {
  const name = storyPath.slice(Math.max(storyPath.lastIndexOf('/'), storyPath.lastIndexOf('\\')) + 1)
  return `e2e/${name.replace(/\.story\.vue$/, '')}.visual.spec.ts`
}
