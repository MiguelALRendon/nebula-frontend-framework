import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { libEntries } from '../lib-entries'
import * as documentViewer from '../src/entries/document-viewer'
import NebulaDocumentViewer from '../src/components/NebulaDocumentViewer.vue'
import { configurePdfViewer } from '../src/utils/pdfViewerConfig'

const root = resolve(__dirname, '..')
const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
  exports: Record<string, unknown>
  sideEffects: string[]
  dependencies: Record<string, string>
}
const subpaths = Object.entries(libEntries).filter(([name]) => name !== 'nebula-ui')

describe('entradas de la librería', () => {
  it('la raíz es nebula-ui y sus exports no cambian', () => {
    expect(libEntries['nebula-ui']).toBe('src/index.ts')
    expect(manifest.exports['.']).toEqual({ types: './dist/index.d.ts', import: './dist/nebula-ui.js' })
    expect(manifest.exports['./style.css']).toBe('./dist/style.css')
  })

  it('toda subruta de exports tiene su entrada en lib-entries', () => {
    const declared = Object.keys(manifest.exports)
      .filter((key) => key !== '.' && !key.endsWith('.css'))
      .map((key) => key.slice(2))
    expect(declared.sort()).toEqual(subpaths.map(([name]) => name).sort())
  })

  it('los fragmentos compartidos cuentan como efectos secundarios', () => {
    expect(manifest.sideEffects).toContain('./dist/chunks/*.js')
  })

  it.each(subpaths)('%s: fuente en src/entries, exports y reexport', async (name, source) => {
    expect(source).toBe(`src/entries/${name}.ts`)
    expect(existsSync(resolve(root, source))).toBe(true)
    expect(manifest.exports[`./${name}`]).toEqual({ types: `./dist/entries/${name}.d.ts`, import: `./dist/${name}.js` })
    const loaded = await import(`../src/entries/${name}.ts`)
    expect(Object.keys(loaded).length).toBeGreaterThan(0)
  })

  it('la entrada del visor reexporta el componente y configurePdfViewer', () => {
    expect(documentViewer.NebulaDocumentViewer).toBe(NebulaDocumentViewer)
    expect(documentViewer.configurePdfViewer).toBe(configurePdfViewer)
  })

  it('el visor es la única entrada que referencia pdfjs-dist', () => {
    expect(manifest.dependencies['pdfjs-dist']).toBe('6.5.438')
    const root_ = readFileSync(resolve(root, 'src/index.ts'), 'utf8')
    expect(root_).not.toMatch(/NebulaDocumentViewer|pdfViewerConfig|pdfjs-dist/)
  })
})
