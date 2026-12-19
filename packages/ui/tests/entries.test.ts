import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { libEntries } from '../lib-entries'
import * as documentViewer from '../src/entries/document-viewer'
import * as ganttChart from '../src/entries/gantt-chart'
import * as resourceScheduler from '../src/entries/resource-scheduler'
import * as orgChart from '../src/entries/org-chart'
import * as richTextEditor from '../src/entries/rich-text-editor'
import * as flowEditor from '../src/entries/flow-editor'
import NebulaRichTextEditor from '../src/components/NebulaRichTextEditor.vue'
import NebulaFlowEditor from '../src/components/NebulaFlowEditor.vue'
import NebulaResourceScheduler from '../src/components/NebulaResourceScheduler.vue'
import NebulaOrgChart from '../src/components/NebulaOrgChart.vue'
import NebulaGanttChart from '../src/components/NebulaGanttChart.vue'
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
    expect(manifest.exports['./package.json']).toBe('./package.json')
  })

  it('toda subruta de exports tiene su entrada en lib-entries', () => {
    const declared = Object.keys(manifest.exports)
      .filter((key) => key !== '.' && key !== './package.json' && !key.endsWith('.css'))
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

  it('la entrada del Gantt reexporta el componente y frappe-gantt es dependencia exacta', () => {
    expect(ganttChart.NebulaGanttChart).toBe(NebulaGanttChart)
    expect(manifest.dependencies['frappe-gantt']).toBe('1.2.2')
  })

  it('la raíz exporta el Gantt sin importar frappe-gantt de forma estática', () => {
    const source = readFileSync(resolve(root, 'src/index.ts'), 'utf8')
    expect(source).toMatch(/NebulaGanttChart/)
    expect(source).not.toMatch(/frappe-gantt/)
  })

  it('las entradas de la agenda y del organigrama reexportan su componente sin dependencias nuevas', () => {
    expect(resourceScheduler.NebulaResourceScheduler).toBe(NebulaResourceScheduler)
    expect(orgChart.NebulaOrgChart).toBe(NebulaOrgChart)
    expect(Object.keys(manifest.dependencies)).toEqual([
      '@lucide/vue',
      '@tiptap/pm',
      '@tiptap/starter-kit',
      '@tiptap/vue-3',
      '@vue-flow/core',
      'frappe-gantt',
      'pdfjs-dist',
    ])
  })

  it('la raíz exporta la agenda y el organigrama', () => {
    const source = readFileSync(resolve(root, 'src/index.ts'), 'utf8')
    expect(source).toMatch(/NebulaResourceScheduler/)
    expect(source).toMatch(/NebulaOrgChart/)
  })

  it('las entradas de los editores reexportan su componente y sus bibliotecas son dependencias exactas', () => {
    expect(richTextEditor.NebulaRichTextEditor).toBe(NebulaRichTextEditor)
    expect(flowEditor.NebulaFlowEditor).toBe(NebulaFlowEditor)
    for (const name of ['@tiptap/vue-3', '@tiptap/starter-kit', '@tiptap/pm']) expect(manifest.dependencies[name]).toBe('3.35.1')
    expect(manifest.dependencies['@vue-flow/core']).toBe('1.48.2')
    expect(libEntries['rich-text-editor']).toBe('src/entries/rich-text-editor.ts')
    expect(libEntries['flow-editor']).toBe('src/entries/flow-editor.ts')
  })

  it('la raíz exporta los editores sin importar Tiptap ni Vue Flow de forma estática', () => {
    const source = readFileSync(resolve(root, 'src/index.ts'), 'utf8')
    expect(source).toMatch(/NebulaRichTextEditor/)
    expect(source).toMatch(/NebulaFlowEditor/)
    expect(source).not.toMatch(/@tiptap|@vue-flow/)
  })
})
