import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

const tiptap = vi.hoisted(() => vi.fn(() => ({ Editor: class Editor {} })))
const kit = vi.hoisted(() => vi.fn(() => ({ default: { configure: () => ({}) } })))
const flow = vi.hoisted(() => vi.fn(() => ({ VueFlow: {} })))
vi.mock('@tiptap/vue-3', tiptap)
vi.mock('@tiptap/starter-kit', kit)
vi.mock('@vue-flow/core', flow)

const sources = () => {
  const root = resolve(__dirname, '../src')
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(ts|vue)$/.test(file) && !file.endsWith('.d.ts'))
    .map((file) => [file, readFileSync(resolve(root, file), 'utf8')] as const)
}

describe('carga diferida de Tiptap y Vue Flow', () => {
  it('importar los componentes no toca ninguna de las dos bibliotecas', async () => {
    await import('../src/components/NebulaRichTextEditor.vue')
    await import('../src/components/NebulaFlowEditor.vue')
    expect([tiptap, kit, flow].map((spy) => spy.mock.calls.length)).toEqual([0, 0, 0])
  })

  it('el cargador del editor entrega Editor y StarterKit', async () => {
    const { richTextLoader } = await import('../src/utils/lazy/richText')
    const library = await richTextLoader.load()
    expect(library.Editor.name).toBe('Editor')
    expect(typeof library.StarterKit.configure).toBe('function')
  })

  it('el cargador del flujo entrega VueFlow', async () => {
    const { flowLoader } = await import('../src/utils/lazy/flow')
    expect(await flowLoader.load()).toHaveProperty('VueFlow')
  })

  it('solo los cargadores referencian los paquetes en src', () => {
    const find = (pattern: RegExp) =>
      sources()
        .filter(([, text]) => pattern.test(text))
        .map(([file]) => file)
    expect(find(/['"]@tiptap\//)).toEqual(['utils/lazy/richText.ts'])
    expect(find(/['"]@vue-flow\//)).toEqual(['utils/lazy/flow.ts'])
  })
})
