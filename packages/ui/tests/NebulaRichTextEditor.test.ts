import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaRichTextEditor from '../src/components/NebulaRichTextEditor.vue'
import * as lazy from '../src/utils/lazy/richText'
import { setLocale } from '../src/utils/i18n'
import type { RichTextLibrary } from '../src/utils/richTextTypes'
import { FakeEditor, fakeLibrary, fakeStarterKit } from './support/fakeTiptap'

enableAutoUnmount(afterEach)

async function show(props: Record<string, unknown> = {}) {
  const view = mount(NebulaRichTextEditor, { props: { modelValue: '', label: 'Notas', ...props }, attachTo: document.body })
  await flushPromises()
  return view
}
const editor = () => FakeEditor.instances[FakeEditor.instances.length - 1]
const tool = (view: VueWrapper, id: string) => view.get(`[data-tool="${id}"]`)
const emitted = (view: VueWrapper, name: string) => view.emitted(name) ?? []

beforeEach(() => {
  FakeEditor.reset()
  fakeStarterKit.configured.length = 0
  vi.spyOn(lazy.richTextLoader, 'load').mockResolvedValue(fakeLibrary as unknown as RichTextLibrary)
  setLocale('es')
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('carga y ciclo de vida', () => {
  it('muestra el esqueleto y no crea el editor hasta que carga la biblioteca', async () => {
    let release: (value: RichTextLibrary) => void = () => undefined
    vi.spyOn(lazy.richTextLoader, 'load').mockReturnValue(new Promise((resolve) => (release = resolve)))
    const view = mount(NebulaRichTextEditor, { props: { label: 'Notas' } })
    expect(view.attributes('data-state')).toBe('loading')
    expect(view.get('[role="status"]').attributes('aria-label')).toBe('Cargando editor')
    expect(FakeEditor.instances).toHaveLength(0)
    expect(tool(view, 'bold').attributes('disabled')).toBeDefined()
    release(fakeLibrary as unknown as RichTextLibrary)
    await flushPromises()
    expect(view.attributes('data-state')).toBe('ready')
    expect(FakeEditor.instances).toHaveLength(1)
    expect(emitted(view, 'ready')).toHaveLength(1)
  })

  it('crea el editor una vez con el contenido, el rol y la etiqueta', async () => {
    const view = await show({ modelValue: '<p>hola</p>', placeholder: 'Escribe' })
    expect(FakeEditor.instances).toHaveLength(1)
    expect(editor().options.content).toBe('<p>hola</p>')
    expect(editor().options.element).toBe(view.get('.content').element)
    expect(editor().options.editorProps.attributes).toEqual({ role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'Notas' })
  })

  it('configura StarterKit con encabezados 2 y 3 y enlaces solo seguros', async () => {
    await show()
    const config = fakeStarterKit.configured[0] as {
      heading: { levels: number[] }
      link: Record<string, unknown> & { isAllowedUri: (url: string) => boolean }
    }
    expect(config.heading.levels).toEqual([2, 3])
    expect(config.link.openOnClick).toBe(false)
    expect(config.link.isAllowedUri('https://x.com')).toBe(true)
    expect(config.link.isAllowedUri('javascript:alert(1)')).toBe(false)
  })

  it('un error de carga muestra la alerta y emite load-failed', async () => {
    vi.spyOn(lazy.richTextLoader, 'load').mockRejectedValue(new Error('sin red'))
    const view = await show()
    expect(view.attributes('data-state')).toBe('error')
    expect(view.get('[role="alert"]').text()).toBe('No se pudo cargar el editor de texto')
    expect(emitted(view, 'error')).toEqual([['load-failed']])
    expect(FakeEditor.instances).toHaveLength(0)
  })

  it('un fallo al crear el editor también se informa', async () => {
    vi.spyOn(lazy.richTextLoader, 'load').mockResolvedValue({
      Editor: class {
        constructor() {
          throw new Error('roto')
        }
      },
      StarterKit: fakeStarterKit,
    } as unknown as RichTextLibrary)
    const view = await show()
    expect(emitted(view, 'error')).toEqual([['load-failed']])
  })

  it('desmontar destruye el editor y desmontar antes de cargar no lo crea', async () => {
    const view = await show()
    const created = editor()
    view.unmount()
    expect(created.destroyed).toBe(true)
    let release: (value: RichTextLibrary) => void = () => undefined
    vi.spyOn(lazy.richTextLoader, 'load').mockReturnValue(new Promise((resolve) => (release = resolve)))
    FakeEditor.reset()
    const early = mount(NebulaRichTextEditor, { props: { label: 'x' } })
    early.unmount()
    release(fakeLibrary as unknown as RichTextLibrary)
    await flushPromises()
    expect(FakeEditor.instances).toHaveLength(0)
    expect(emitted(early, 'ready')).toHaveLength(0)
  })

  it('desmontar antes de que falle la carga no emite error', async () => {
    let fail: (reason: Error) => void = () => undefined
    vi.spyOn(lazy.richTextLoader, 'load').mockReturnValue(new Promise((_resolve, reject) => (fail = reject)))
    const view = mount(NebulaRichTextEditor, { props: { label: 'x' } })
    view.unmount()
    fail(new Error('x'))
    await flushPromises()
    expect(emitted(view, 'error')).toHaveLength(0)
  })
})

describe('v-model y saneamiento', () => {
  it('sanea el HTML de entrada antes de cargarlo', async () => {
    await show({ modelValue: '<p onclick="x()">a</p><script>alert(1)</script><a href="javascript:alert(1)">l</a>' })
    expect(editor().options.content).toBe('<p>a</p><a>l</a>')
  })

  it('emite el HTML del editor saneado y vacío como cadena vacía', async () => {
    const view = await show()
    editor().type('<p>x</p><script>alert(1)</script>')
    expect(emitted(view, 'update:modelValue').at(-1)).toEqual(['<p>x</p>'])
    editor().type('<p></p>')
    expect(emitted(view, 'update:modelValue').at(-1)).toEqual([''])
  })

  it('un cambio del padre actualiza el contenido sin reemitir ni entrar en bucle', async () => {
    const view = await show({ modelValue: '<p>a</p>' })
    await view.setProps({ modelValue: '<p>b</p>' })
    expect(editor().setContentCalls).toEqual([['<p>b</p>', { emitUpdate: false }]])
    expect(emitted(view, 'update:modelValue')).toHaveLength(0)
    editor().type('<p>c</p>')
    await view.setProps({ modelValue: '<p>c</p>' })
    expect(editor().setContentCalls).toHaveLength(1)
  })

  it('un documento distinto del padre reinicia el historial y la edicion propia no', async () => {
    const view = await show({ modelValue: '<p>a</p>' })
    editor().type('<p>c</p>')
    await view.setProps({ modelValue: '<p>c</p>' })
    expect(editor().calls).not.toContain('clearHistory')
    await view.setProps({ modelValue: '<p>otro</p>' })
    expect(editor().calls).toEqual(['clearHistory'])
  })

  it('un valor del padre ya reflejado no vuelve a cargarse', async () => {
    const view = await show({ modelValue: '<p>a</p>' })
    await view.setProps({ modelValue: '<p>a</p>' })
    await view.setProps({ modelValue: '<p onclick="x">a</p>' })
    expect(editor().setContentCalls).toHaveLength(0)
  })

  it('un cambio del padre antes de cargar se ignora y la carga usa el valor vigente', async () => {
    let release: (value: RichTextLibrary) => void = () => undefined
    vi.spyOn(lazy.richTextLoader, 'load').mockReturnValue(new Promise((resolve) => (release = resolve)))
    const view = mount(NebulaRichTextEditor, { props: { modelValue: '<p>a</p>', label: 'x' }, attachTo: document.body })
    await view.setProps({ modelValue: '<p>b</p>' })
    release(fakeLibrary as unknown as RichTextLibrary)
    await flushPromises()
    expect(editor().options.content).toBe('<p>b</p>')
  })

  it('pegar bloques conserva separadores entre palabras', async () => {
    await show()
    const paste = editor().options.editorProps.transformPastedHTML
    expect(paste('<div>one</div><div>two</div>')).toBe('one two')
    expect(paste('<h1>t</h1><ul><li>a</li><li>b</li></ul>')).toBe('t <ul><li>a</li><li>b</li></ul>')
  })

  it('pegar HTML hostil lo sanea', async () => {
    await show()
    const paste = editor().options.editorProps.transformPastedHTML
    expect(paste('<p>a</p><img src=x onerror=alert(1)><a href="javascript:alert(1)">z</a>')).toBe('<p>a</p><a>z</a>')
  })

  it('tolera un modelValue no textual', async () => {
    await show({ modelValue: null })
    expect(editor().options.content).toBe('')
  })

  it('el marcado visible no ejecuta nada ni se inyecta en el DOM del componente', async () => {
    const view = await show({ modelValue: '<img src=x onerror="window.__pwn=1"><script>window.__pwn=1</script>' })
    expect(view.find('img, script').exists()).toBe(false)
    expect((window as unknown as { __pwn?: number }).__pwn).toBeUndefined()
  })
})

describe('barra de herramientas', () => {
  it('lista las diez herramientas con nombre accesible y rol toolbar', async () => {
    const view = await show()
    const bar = view.get('[role="toolbar"]')
    expect(bar.attributes('aria-orientation')).toBe('horizontal')
    expect(bar.attributes('aria-label')).toBe('Formato de texto')
    const names = view.findAll('[data-tool]').map((button) => button.attributes('aria-label'))
    expect(names).toEqual([
      'Negrita',
      'Cursiva',
      'Subrayado',
      'Encabezado 2',
      'Encabezado 3',
      'Lista con viñetas',
      'Lista numerada',
      'Enlace',
      'Deshacer',
      'Rehacer',
    ])
  })

  it('aria-pressed sigue el estado activo y undo y redo no son interruptores', async () => {
    const view = await show()
    expect(tool(view, 'bold').attributes('aria-pressed')).toBe('false')
    editor().active.add('bold')
    editor().active.add('heading:3')
    editor().fire('transaction')
    await flushPromises()
    expect(tool(view, 'bold').attributes('aria-pressed')).toBe('true')
    expect(tool(view, 'h3').attributes('aria-pressed')).toBe('true')
    expect(tool(view, 'h2').attributes('aria-pressed')).toBe('false')
    expect(tool(view, 'undo').attributes('aria-pressed')).toBeUndefined()
  })

  it('cada herramienta ejecuta su comando con el foco', async () => {
    const view = await show()
    editor().canUndo = true
    editor().canRedo = true
    editor().fire('selectionUpdate')
    await flushPromises()
    const expected: Record<string, string> = {
      bold: 'toggleBold',
      italic: 'toggleItalic',
      underline: 'toggleUnderline',
      h2: 'toggleHeading:{"level":2}',
      h3: 'toggleHeading:{"level":3}',
      bulletList: 'toggleBulletList',
      orderedList: 'toggleOrderedList',
      undo: 'undo',
      redo: 'redo',
    }
    for (const [id, command] of Object.entries(expected)) {
      editor().calls.length = 0
      await tool(view, id).trigger('click')
      expect(editor().calls, id).toEqual(['focus', command, 'run'])
    }
  })

  it('deshacer y rehacer se deshabilitan sin historial', async () => {
    const view = await show()
    expect(tool(view, 'undo').attributes('disabled')).toBeDefined()
    expect(tool(view, 'redo').attributes('disabled')).toBeDefined()
    editor().canUndo = true
    editor().fire('transaction')
    await flushPromises()
    expect(tool(view, 'undo').attributes('disabled')).toBeUndefined()
  })

  it('tabindex itinerante y flechas, Inicio y Fin mueven el foco', async () => {
    const view = await show()
    const focused = () => (document.activeElement as HTMLElement | null)?.dataset.tool
    expect(view.findAll('[data-tool]').filter((button) => button.attributes('tabindex') === '0')).toHaveLength(1)
    await tool(view, 'bold').trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    expect(focused()).toBe('italic')
    expect(tool(view, 'italic').attributes('tabindex')).toBe('0')
    expect(tool(view, 'bold').attributes('tabindex')).toBe('-1')
    await tool(view, 'italic').trigger('keydown', { key: 'ArrowLeft' })
    await tool(view, 'bold').trigger('keydown', { key: 'ArrowLeft' })
    await flushPromises()
    expect(focused()).toBe('link')
    await tool(view, 'link').trigger('keydown', { key: 'Home' })
    await flushPromises()
    expect(focused()).toBe('bold')
    await tool(view, 'bold').trigger('keydown', { key: 'End' })
    await flushPromises()
    expect(focused()).toBe('link')
  })

  it('otras teclas no mueven el foco y Tab queda libre', async () => {
    const view = await show()
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    tool(view, 'bold').element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
    await tool(view, 'bold').trigger('keydown', { key: 'a' })
    expect(tool(view, 'bold').attributes('tabindex')).toBe('0')
  })

  it('las flechas se saltan los botones deshabilitados', async () => {
    const view = await show()
    await tool(view, 'link').trigger('keydown', { key: 'ArrowRight' })
    await flushPromises()
    expect((document.activeElement as HTMLElement).dataset.tool).toBe('bold')
  })

  it('toolbar limita y ordena las herramientas, y vacío no pinta barra', async () => {
    const subset = await show({ toolbar: ['link', 'bold'] })
    expect(subset.findAll('[data-tool]').map((button) => button.attributes('data-tool'))).toEqual(['bold', 'link'])
    const none = await show({ toolbar: [] })
    expect(none.find('[role="toolbar"]').exists()).toBe(false)
  })

  it('sin herramientas habilitadas la primera conserva el tope itinerante', async () => {
    const view = await show({ toolbar: ['undo'] })
    expect(tool(view, 'undo').attributes('tabindex')).toBe('0')
  })
})

describe('enlace', () => {
  async function openRow(view: VueWrapper) {
    await tool(view, 'link').trigger('click')
    await flushPromises()
    return view.get('.link-row')
  }
  const field = (view: VueWrapper) => view.get('.link-row input')

  it('abre la fila con el campo enfocado y rechaza javascript: sin crear enlace', async () => {
    const view = await show()
    const row = await openRow(view)
    expect(row.attributes('role')).toBe('group')
    expect(document.activeElement).toBe(field(view).element)
    await field(view).setValue('javascript:alert(1)')
    await row.findAll('button')[0].trigger('click')
    expect(emitted(view, 'error')).toEqual([['invalid-link']])
    expect(view.get('.link-row').text()).toContain('Solo se admiten direcciones http, https y mailto')
    expect(editor().calls.some((call) => call.startsWith('setLink'))).toBe(false)
    expect(view.find('.link-row').exists()).toBe(true)
  })

  it('rechaza una direccion con espacios y muestra el error', async () => {
    const view = await show()
    const row = await openRow(view)
    await field(view).setValue('https://x.com/a b')
    await row.findAll('button')[0].trigger('click')
    expect(emitted(view, 'error')).toEqual([['invalid-link']])
    expect(view.get('.link-row').text()).toContain('Solo se admiten direcciones')
    expect(editor().calls.some((call) => call.startsWith('setLink'))).toBe(false)
  })

  it('aplica una dirección https y cierra la fila devolviendo el foco', async () => {
    const view = await show()
    const row = await openRow(view)
    await field(view).setValue('https://x.com')
    await row.findAll('button')[0].trigger('click')
    await flushPromises()
    expect(editor().calls).toEqual(['focus', 'extendMarkRange:"link"', 'setLink:{"href":"https://x.com"}', 'run'])
    expect(view.find('.link-row').exists()).toBe(false)
    expect(view.get('[aria-live="polite"]').text()).toBe('Enlace aplicado')
    expect((document.activeElement as HTMLElement).dataset.tool).toBe('link')
  })

  it('Enter aplica y Escape cancela', async () => {
    const view = await show()
    await openRow(view)
    await field(view).setValue('mailto:a@b.com')
    await field(view).trigger('keydown', { key: 'Enter' })
    expect(editor().calls).toContain('setLink:{"href":"mailto:a@b.com"}')
    await openRow(view)
    await field(view).trigger('keydown', { key: 'Escape' })
    expect(view.find('.link-row').exists()).toBe(false)
  })

  it('Enter en un botón no aplica por sí mismo y otras teclas se ignoran', async () => {
    const view = await show()
    const row = await openRow(view)
    await field(view).setValue('https://x.com')
    await row.findAll('button')[1].trigger('keydown', { key: 'Enter' })
    await field(view).trigger('keydown', { key: 'a' })
    expect(editor().calls).toHaveLength(0)
  })

  it('un campo vacío quita el enlace y el botón quitar aparece solo con enlace activo', async () => {
    const view = await show()
    let row = await openRow(view)
    expect(row.findAll('button')).toHaveLength(2)
    await row.findAll('button')[1].trigger('click')
    await flushPromises()
    editor().active.add('link')
    editor().linkHref = 'https://viejo.com'
    editor().fire('selectionUpdate')
    row = await openRow(view)
    expect((field(view).element as HTMLInputElement).value).toBe('https://viejo.com')
    expect(row.findAll('button')).toHaveLength(3)
    await field(view).setValue('   ')
    await row.findAll('button')[0].trigger('click')
    expect(editor().calls).toEqual(['focus', 'extendMarkRange:"link"', 'unsetLink', 'run'])
    expect(view.get('[aria-live="polite"]').text()).toBe('Enlace quitado')
  })

  it('el botón quitar enlace lo elimina', async () => {
    const view = await show()
    editor().active.add('link')
    editor().fire('selectionUpdate')
    await flushPromises()
    const row = await openRow(view)
    await row.findAll('button')[1].trigger('click')
    expect(editor().calls).toContain('unsetLink')
  })
})

describe('deshabilitado, marcador y textos', () => {
  it('deshabilitado apaga la edición, marca aria-disabled y bloquea la barra', async () => {
    const view = await show({ disabled: true })
    expect(editor().editable).toBe(false)
    expect(view.get('[role="textbox"]').attributes('aria-disabled')).toBe('true')
    expect(tool(view, 'bold').attributes('disabled')).toBeDefined()
    await view.setProps({ disabled: false })
    expect(editor().editable).toBe(true)
    expect(view.get('[role="textbox"]').attributes('aria-disabled')).toBeUndefined()
    expect(tool(view, 'bold').attributes('disabled')).toBeUndefined()
  })

  it('el marcador aparece solo con el editor vacío', async () => {
    const view = await show({ placeholder: 'Escribe aquí' })
    expect(view.get('.placeholder').text()).toBe('Escribe aquí')
    expect(view.get('.placeholder').attributes('aria-hidden')).toBe('true')
    editor().type('<p>a</p>')
    await flushPromises()
    expect(view.find('.placeholder').exists()).toBe(false)
    const plain = await show()
    expect(plain.find('.placeholder').exists()).toBe(false)
  })

  it('sin etiqueta usa el texto del diccionario y cambia con el idioma', async () => {
    const view = mount(NebulaRichTextEditor, { props: { modelValue: '' }, attachTo: document.body })
    await flushPromises()
    expect(editor().options.editorProps.attributes['aria-label']).toBe('Editor de texto enriquecido')
    setLocale('en')
    await flushPromises()
    expect(view.get('[role="textbox"]').attributes('aria-label')).toBe('Rich text editor')
    expect(tool(view, 'bold').attributes('aria-label')).toBe('Bold')
    expect(view.get('[role="toolbar"]').attributes('aria-label')).toBe('Text formatting')
  })
})
