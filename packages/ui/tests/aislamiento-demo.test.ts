import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { coupled, coupledFiles, sourcesIn } from '../../../tests/support/demo-coupling'

const SRC = resolve(__dirname, '../src')

describe('aislamiento de la librería respecto a la demo', () => {
  it.each([
    "import { x } from '@/stores/ui'",
    "import App from '../../../apps/demo/src/App.vue'",
    "import y from '@miguelalrendon/demo'",
    "import { projects } from '../data/mock'",
    "import { ws } from '../stores/workspace'",
  ])('detecta %s', (line) => {
    expect(coupled(line)).not.toEqual([])
  })

  it('ningún archivo de src depende de la demo', () => {
    expect(sourcesIn(SRC).length).toBeGreaterThan(100)
    expect(coupledFiles(SRC)).toEqual([])
  })
})
