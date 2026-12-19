import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildMatrix, DENSITIES, isCompleteMatrix, missingMatrixSpecs, MOTIONS, specPathFor, THEMES, type Combo } from '../src/utils/quality/matrix'

const UI_ROOT = resolve(__dirname, '..')
const GOOD_SPEC = "import { buildMatrix } from './matrix'\nfor (const combo of buildMatrix()) { test(combo.id) }"

describe('isCompleteMatrix', () => {
  it('rechaza una matriz vacia', () => {
    expect(isCompleteMatrix([])).toBe(false)
  })

  it('rechaza una matriz a la que le falta una combinacion', () => {
    expect(isCompleteMatrix(buildMatrix().slice(1))).toBe(false)
  })

  it('rechaza una matriz sin movimiento reducido', () => {
    expect(isCompleteMatrix(buildMatrix().filter((combo) => combo.motion !== 'reduce'))).toBe(false)
  })

  it('rechaza una matriz con una combinacion duplicada en lugar de la faltante', () => {
    const combos = buildMatrix()
    combos[7] = combos[0]
    expect(isCompleteMatrix(combos)).toBe(false)
  })

  it('rechaza una matriz con ocho ids pero uno ajeno', () => {
    const combos: Combo[] = buildMatrix().map((combo, index) => (index === 3 ? { ...combo, id: 'otro' } : combo))
    expect(isCompleteMatrix(combos)).toBe(false)
  })

  it('rechaza una matriz con una combinacion de mas', () => {
    const combos = [...buildMatrix(), { id: 'extra', theme: 'light', density: 'comfortable', motion: 'normal' } as Combo]
    expect(isCompleteMatrix(combos)).toBe(false)
  })

  it('rechaza nueve combinaciones que repiten un id existente', () => {
    expect(isCompleteMatrix([...buildMatrix(), buildMatrix()[0]])).toBe(false)
  })

  it('acepta la matriz completa en cualquier orden', () => {
    expect(isCompleteMatrix(buildMatrix().reverse())).toBe(true)
  })
})

describe('buildMatrix', () => {
  it('produce ocho combinaciones', () => {
    expect(buildMatrix()).toHaveLength(8)
  })

  it('no repite identificadores', () => {
    const ids = buildMatrix().map((combo) => combo.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('no repite ninguna terna tema, densidad y movimiento', () => {
    const ternas = buildMatrix().map((combo) => `${combo.theme}/${combo.density}/${combo.motion}`)
    expect(new Set(ternas).size).toBe(8)
  })

  it('incluye movimiento reducido en cuatro combinaciones', () => {
    expect(buildMatrix().filter((combo) => combo.motion === 'reduce')).toHaveLength(4)
  })

  it('incluye densidad compacta en cuatro combinaciones', () => {
    expect(buildMatrix().filter((combo) => combo.density === 'compact')).toHaveLength(4)
  })

  it('incluye tema oscuro en cuatro combinaciones', () => {
    expect(buildMatrix().filter((combo) => combo.theme === 'dark')).toHaveLength(4)
  })

  it('usa solo los valores declarados en cada eje', () => {
    for (const combo of buildMatrix()) {
      expect(THEMES).toContain(combo.theme)
      expect(DENSITIES).toContain(combo.density)
      expect(MOTIONS).toContain(combo.motion)
    }
  })

  it('compone el id con los tres ejes en orden fijo', () => {
    const [first] = buildMatrix()
    expect(first).toEqual({ id: 'light-comfortable-normal', theme: 'light', density: 'comfortable', motion: 'normal' })
  })

  it('devuelve una lista nueva en cada llamada', () => {
    const first = buildMatrix()
    first.pop()
    expect(buildMatrix()).toHaveLength(8)
  })
})

describe('specPathFor', () => {
  it('deriva el spec visual del nombre de la historia', () => {
    expect(specPathFor('src/components/NebulaButton.story.vue')).toBe('e2e/NebulaButton.visual.spec.ts')
  })

  it('acepta separadores de Windows y rutas de graficas', () => {
    expect(specPathFor('src\\charts\\NChart.story.vue')).toBe('e2e/NChart.visual.spec.ts')
  })

  it('acepta un nombre de archivo sin carpeta', () => {
    expect(specPathFor('NebulaCard.story.vue')).toBe('e2e/NebulaCard.visual.spec.ts')
  })

  it('acepta rutas mezclando separadores', () => {
    expect(specPathFor('src/charts\\NChart.story.vue')).toBe('e2e/NChart.visual.spec.ts')
  })

  it('quita el sufijo solo al final del nombre', () => {
    expect(specPathFor('src/A.story.vueB.story.vue')).toBe('e2e/A.story.vueB.visual.spec.ts')
  })

  it('solo quita el sufijo final de la historia', () => {
    expect(specPathFor('src/components/Story.story.vue')).toBe('e2e/Story.visual.spec.ts')
  })
})

describe('missingMatrixSpecs', () => {
  it('senala una historia sin spec visual', () => {
    expect(missingMatrixSpecs(['e2e/NebulaCard.visual.spec.ts'], new Map())).toEqual(['e2e/NebulaCard.visual.spec.ts'])
  })

  it('senala un spec existente que no usa buildMatrix', () => {
    const specs = new Map([['e2e/NebulaCard.visual.spec.ts', "test('x', () => {})"]])
    expect(missingMatrixSpecs(['e2e/NebulaCard.visual.spec.ts'], specs)).toEqual(['e2e/NebulaCard.visual.spec.ts'])
  })

  it('senala un spec que importa buildMatrix pero nunca lo invoca', () => {
    const specs = new Map([['e2e/NebulaCard.visual.spec.ts', "import { buildMatrix } from './matrix'"]])
    expect(missingMatrixSpecs(['e2e/NebulaCard.visual.spec.ts'], specs)).toEqual(['e2e/NebulaCard.visual.spec.ts'])
  })

  it('senala un spec que invoca buildMatrix sin importarlo de la matriz comun', () => {
    const specs = new Map([['e2e/NebulaCard.visual.spec.ts', 'const combos = buildMatrix()']])
    expect(missingMatrixSpecs(['e2e/NebulaCard.visual.spec.ts'], specs)).toEqual(['e2e/NebulaCard.visual.spec.ts'])
  })

  it('senala un spec vacio', () => {
    expect(missingMatrixSpecs(['e2e/NebulaCard.visual.spec.ts'], new Map([['e2e/NebulaCard.visual.spec.ts', '']]))).toEqual(['e2e/NebulaCard.visual.spec.ts'])
  })

  it('devuelve solo las historias incumplidas entre varias', () => {
    const specs = new Map([['e2e/NebulaButton.visual.spec.ts', GOOD_SPEC]])
    expect(missingMatrixSpecs(['e2e/NebulaButton.visual.spec.ts', 'e2e/NebulaCard.visual.spec.ts'], specs)).toEqual(['e2e/NebulaCard.visual.spec.ts'])
  })

  it('no senala nada sin historias', () => {
    expect(missingMatrixSpecs([], new Map())).toEqual([])
  })

  it('senala un spec que invoca otra funcion cuyo nombre empieza igual', () => {
    const specs = new Map([['e2e/NebulaCard.visual.spec.ts', "import { buildMatrix } from './matrix'\nbuildMatrixLegacy()"]])
    expect(missingMatrixSpecs(['e2e/NebulaCard.visual.spec.ts'], specs)).toEqual(['e2e/NebulaCard.visual.spec.ts'])
  })

  it('acepta importaciones sin espacio tras from y con espacios antes del parentesis', () => {
    const specs = new Map([['e2e/NebulaCard.visual.spec.ts', "import { buildMatrix } from'./matrix'\nbuildMatrix ()"]])
    expect(missingMatrixSpecs(['e2e/NebulaCard.visual.spec.ts'], specs)).toEqual([])
  })

  it('acepta importaciones con varios espacios tras from', () => {
    const specs = new Map([['e2e/NebulaCard.visual.spec.ts', "import { buildMatrix } from   './matrix'\nbuildMatrix()"]])
    expect(missingMatrixSpecs(['e2e/NebulaCard.visual.spec.ts'], specs)).toEqual([])
  })

  it('acepta un spec que importa e invoca buildMatrix', () => {
    expect(missingMatrixSpecs(['e2e/NebulaButton.visual.spec.ts'], new Map([['e2e/NebulaButton.visual.spec.ts', GOOD_SPEC]]))).toEqual([])
  })
})

describe('regla AC-054.3 sobre el repositorio', () => {
  const stories = (readdirSync(join(UI_ROOT, 'src'), { recursive: true }) as string[])
    .map((path) => path.replace(/\\/g, '/'))
    .filter((path) => path.endsWith('.story.vue'))

  it('encuentra la historia del piloto', () => {
    expect(stories).toContain('components/NebulaButton.story.vue')
  })

  it('cada historia tiene su spec visual y este usa buildMatrix', () => {
    const specPaths = stories.map((story) => specPathFor(story))
    const specs = new Map(specPaths.map((path) => [path, existsSync(join(UI_ROOT, path)) ? readFileSync(join(UI_ROOT, path), 'utf8') : undefined]))
    expect(missingMatrixSpecs(specPaths, specs)).toEqual([])
  })
})
