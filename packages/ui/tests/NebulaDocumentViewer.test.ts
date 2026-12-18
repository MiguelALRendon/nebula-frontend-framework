import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { h } from 'vue'
import NebulaDocumentViewer from '../src/components/NebulaDocumentViewer.vue'
import NebulaAlert from '../src/components/NebulaAlert.vue'
import { configurePdfViewer, type PdfLibrary, type PdfPage, type PdfRenderTask } from '../src/utils/pdfViewerConfig'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)

interface Deferred<T> {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (reason: unknown) => void
}
function deferred<T>(): Deferred<T> {
  const result = {} as Deferred<T>
  result.promise = new Promise<T>((resolve, reject) => Object.assign(result, { resolve, reject }))
  return result
}
const cancelled = () => Object.assign(new Error('cancelled'), { name: 'RenderingCancelledException' })

interface Setup {
  pages?: number
  size?: { width: number; height: number }
  texts?: string[]
  manualRender?: boolean
  textFails?: boolean
}

function fake({ pages = 3, size = { width: 100, height: 200 }, texts = [], manualRender = false, textFails = false }: Setup = {}) {
  const renders: { page: number; cancel: ReturnType<typeof vi.fn>; done: Deferred<void>; viewport: { width: number; height: number } }[] = []
  const destroy = vi.fn(() => Promise.resolve())
  const open = deferred<{ numPages: number; getPage: (n: number) => Promise<PdfPage> }>()
  const doc = {
    numPages: pages,
    getPage: (n: number): Promise<PdfPage> =>
      Promise.resolve({
        getViewport: ({ scale }) => ({ width: size.width * scale, height: size.height * scale }),
        render: ({ viewport }) => {
          const done = deferred<void>()
          const record = { page: n, cancel: vi.fn(() => done.reject(cancelled())), done, viewport }
          renders.push(record)
          if (!manualRender) done.resolve()
          return { promise: done.promise, cancel: record.cancel } satisfies PdfRenderTask
        },
        getTextContent: () =>
          textFails ? Promise.reject(new Error('sin texto')) : Promise.resolve({ items: (texts[n - 1] ?? '').split('|').map((str) => ({ str })) }),
      }),
  }
  const getDocument = vi.fn(() => ({ promise: open.promise, destroy }))
  const library: PdfLibrary = { getDocument: getDocument as unknown as PdfLibrary['getDocument'], GlobalWorkerOptions: { workerSrc: '' } }
  return { library, renders, destroy, getDocument, open, doc }
}

async function show(setup: Setup = {}, props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  const env = fake(setup)
  configurePdfViewer({ load: () => Promise.resolve(env.library) })
  env.open.resolve(env.doc)
  const view = mount(NebulaDocumentViewer, { props: { src: 'doc.pdf', ...props }, slots: slots as never, attachTo: document.body })
  await flushPromises()
  return { ...env, view }
}
const status = (view: ReturnType<typeof mount>) => view.get('.status').text()
const click = async (view: ReturnType<typeof mount>, name: string) => {
  await view.get(`button[aria-label="${name}"]`).trigger('click')
  await flushPromises()
}

beforeEach(() => configurePdfViewer())
afterEach(() => {
  configurePdfViewer()
  setLocale('es')
})

describe('NebulaDocumentViewer', () => {
  it('mientras carga muestra el cargador y la región con nombre', async () => {
    const env = fake()
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    const view = mount(NebulaDocumentViewer, { props: { src: 'doc.pdf' }, attachTo: document.body })
    await flushPromises()
    expect(view.get('section').attributes('role')).toBe('region')
    expect(view.get('section').attributes('aria-label')).toBe('Visor de documentos')
    expect(view.get('section').attributes('tabindex')).toBe('0')
    expect(view.find('svg[aria-label="Cargando documento"]').exists()).toBe(true)
    expect(view.find('.toolbar').exists()).toBe(false)
    expect(view.get('canvas').isVisible()).toBe(false)
  })

  it('label sustituye al nombre de la región', async () => {
    const { view } = await show({}, { label: 'Contrato' })
    expect(view.get('section').attributes('aria-label')).toBe('Contrato')
  })

  it('al abrir muestra la página 1 de N, emite load y dibuja', async () => {
    const { view, renders, getDocument } = await show()
    expect(status(view)).toBe('Página 1 de 3')
    expect(view.emitted('load')).toEqual([[{ pages: 3 }]])
    expect(view.get('canvas').attributes('aria-label')).toBe('Página 1 de 3')
    expect(view.get('canvas').attributes('role')).toBe('img')
    expect(renders.map((render) => render.page)).toEqual([1])
    expect(getDocument).toHaveBeenCalledWith({ url: 'doc.pdf' })
  })

  it('el estado de la página se anuncia con aria-live', async () => {
    const { view } = await show()
    expect(view.get('.status').attributes('aria-live')).toBe('polite')
    expect(view.get('.status').classes()).toContain('n-num')
  })

  it('Siguiente avanza hasta el final y se deshabilita; Anterior retrocede', async () => {
    const { view, renders } = await show()
    const next = () => view.get('button[aria-label="Página siguiente"]')
    const previous = () => view.get('button[aria-label="Página anterior"]')
    expect(previous().attributes('disabled')).toBeDefined()
    await click(view, 'Página siguiente')
    await click(view, 'Página siguiente')
    expect(status(view)).toBe('Página 3 de 3')
    expect(next().attributes('disabled')).toBeDefined()
    expect(previous().attributes('disabled')).toBeUndefined()
    expect(view.emitted('update:page')).toEqual([[2], [3]])
    expect(renders.map((render) => render.page)).toEqual([1, 2, 3])
    await click(view, 'Página anterior')
    expect(status(view)).toBe('Página 2 de 3')
  })

  it('si el botón enfocado se deshabilita el foco pasa a la región', async () => {
    const { view } = await show({ pages: 2 })
    const next = view.get('button[aria-label="Página siguiente"]').element as HTMLButtonElement
    next.focus()
    await click(view, 'Página siguiente')
    expect(document.activeElement).toBe(view.get('section').element)
  })

  it('las teclas navegan con el visor enfocado', async () => {
    const { view } = await show({ pages: 5 })
    const press = async (key: string) => {
      await view.get('section').trigger('keydown', { key })
      await flushPromises()
    }
    await press('ArrowRight')
    expect(status(view)).toBe('Página 2 de 5')
    await press('PageDown')
    expect(status(view)).toBe('Página 3 de 5')
    await press('ArrowLeft')
    expect(status(view)).toBe('Página 2 de 5')
    await press('PageUp')
    expect(status(view)).toBe('Página 1 de 5')
    await press('End')
    expect(status(view)).toBe('Página 5 de 5')
    await press('Home')
    expect(status(view)).toBe('Página 1 de 5')
  })

  it('una tecla ajena o una ya atendida no navega', async () => {
    const { view } = await show()
    await view.get('section').trigger('keydown', { key: 'a' })
    await view.get('section').trigger('keydown', { key: 'constructor' })
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true, bubbles: true })
    event.preventDefault()
    view.get('section').element.dispatchEvent(event)
    await flushPromises()
    expect(status(view)).toBe('Página 1 de 3')
  })

  it('en el primer o último extremo las teclas no emiten', async () => {
    const { view } = await show()
    await view.get('section').trigger('keydown', { key: 'ArrowLeft' })
    await view.get('section').trigger('keydown', { key: 'Home' })
    expect(view.emitted('update:page')).toBeUndefined()
  })

  it('la prop page abre en esa página', async () => {
    const { view, renders } = await show({}, { page: 2 })
    expect(status(view)).toBe('Página 2 de 3')
    expect(renders.map((render) => render.page)).toEqual([2])
    expect(view.emitted('update:page')).toBeUndefined()
  })

  it.each([
    [0, 1],
    [-4, 1],
    [99, 3],
    [2.6, 3],
    [Number.NaN, 1],
  ])('page %s al abrir se acota a %s y lo emite', async (page, expected) => {
    const { view } = await show({}, { page })
    expect(status(view)).toBe(`Página ${expected} de 3`)
    expect(view.emitted('update:page')).toEqual([[expected]])
  })

  it('cambiar la prop page navega y una fuera de rango se acota y se emite', async () => {
    const { view, renders } = await show()
    await view.setProps({ page: 3 })
    await flushPromises()
    expect(status(view)).toBe('Página 3 de 3')
    expect(view.emitted('update:page')).toBeUndefined()
    await view.setProps({ page: 40 })
    await flushPromises()
    expect(status(view)).toBe('Página 3 de 3')
    expect(view.emitted('update:page')).toEqual([[3]])
    expect(renders.map((render) => render.page)).toEqual([1, 3])
  })

  it('cambiar page mientras carga no rompe y se aplica al abrir', async () => {
    const env = fake()
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    const view = mount(NebulaDocumentViewer, { props: { src: 'a.pdf' }, attachTo: document.body })
    await view.setProps({ page: 2 })
    env.open.resolve(env.doc)
    await flushPromises()
    expect(status(view)).toBe('Página 2 de 3')
  })

  it('un page que ya es el actual no vuelve a dibujar', async () => {
    const { view, renders } = await show()
    await view.setProps({ page: 1 })
    await flushPromises()
    expect(renders).toHaveLength(1)
  })

  it('un fallo al cargar la biblioteca cae en error', async () => {
    configurePdfViewer({ load: () => Promise.reject(new Error('sin worker')) })
    const view = mount(NebulaDocumentViewer, { props: { src: 'a.pdf' }, attachTo: document.body })
    await flushPromises()
    expect(view.findComponent(NebulaAlert).text()).toContain('No se pudo abrir el documento')
    expect((view.emitted('error')![0][0] as Error).message).toBe('sin worker')
    expect(view.find('.toolbar').exists()).toBe(false)
  })

  it('un PDF corrupto cae en error con aviso de tono error', async () => {
    const env = fake()
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    const view = mount(NebulaDocumentViewer, { props: { src: new Uint8Array([1, 2]) }, attachTo: document.body })
    env.open.reject(Object.assign(new Error('Invalid PDF structure.'), { name: 'InvalidPDFException' }))
    await flushPromises()
    expect(view.findComponent(NebulaAlert).props('tone')).toBe('error')
    expect(view.get('canvas').isVisible()).toBe(false)
    expect(view.emitted('error')).toHaveLength(1)
  })

  it('un PDF protegido con contraseña lo dice', async () => {
    const env = fake()
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    const view = mount(NebulaDocumentViewer, { props: { src: 'p.pdf' }, attachTo: document.body })
    env.open.reject(Object.assign(new Error('No password given'), { name: 'PasswordException' }))
    await flushPromises()
    expect(view.findComponent(NebulaAlert).text()).toContain('protegido con contraseña')
  })

  it('un motivo que no es Error se envuelve en uno', async () => {
    const env = fake()
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    const view = mount(NebulaDocumentViewer, { props: { src: 'p.pdf' }, attachTo: document.body })
    env.open.reject('texto')
    await flushPromises()
    expect((view.emitted('error')![0][0] as Error).message).toBe('texto')
  })

  it('un documento sin páginas es error', async () => {
    const { view } = await show({ pages: 0 })
    expect(view.findComponent(NebulaAlert).exists()).toBe(true)
    expect(view.emitted('load')).toBeUndefined()
    expect(view.emitted('error')).toHaveLength(1)
  })

  it('los slots loading y error sustituyen a los de defecto y el de error recibe el error', async () => {
    const env = fake()
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    let received: unknown
    const view = mount(NebulaDocumentViewer, {
      props: { src: 'a.pdf' },
      slots: {
        loading: () => h('i', { class: 'mi-carga' }),
        error: (scope: { error: unknown }) => ((received = scope.error), h('b', { class: 'mi-error' })),
      },
      attachTo: document.body,
    })
    await flushPromises()
    expect(view.find('.mi-carga').exists()).toBe(true)
    env.open.reject(new Error('roto'))
    await flushPromises()
    expect(view.find('.mi-carga').exists()).toBe(false)
    expect(view.find('.mi-error').exists()).toBe(true)
    expect((received as Error).message).toBe('roto')
  })

  it('cambiar src durante la carga ignora el resultado anterior y destruye su tarea', async () => {
    const first = fake()
    const second = fake({ pages: 7 })
    const libraries = [first.library, second.library]
    configurePdfViewer({ load: () => Promise.resolve(libraries.shift()!) })
    const view = mount(NebulaDocumentViewer, { props: { src: 'a.pdf' }, attachTo: document.body })
    await flushPromises()
    await view.setProps({ src: 'b.pdf' })
    await flushPromises()
    second.open.resolve(second.doc)
    await flushPromises()
    first.open.resolve(first.doc)
    await flushPromises()
    expect(status(view)).toBe('Página 1 de 7')
    expect(first.destroy).toHaveBeenCalled()
    expect(view.emitted('load')).toEqual([[{ pages: 7 }]])
  })

  it('cambiar src tras abrir destruye la tarea previa y vuelve a cargar', async () => {
    const { view, destroy, library, getDocument } = await show()
    const next = fake({ pages: 2 })
    configurePdfViewer({ load: () => Promise.resolve(next.library) })
    next.open.resolve(next.doc)
    await view.setProps({ src: 'otro.pdf' })
    await flushPromises()
    expect(destroy).toHaveBeenCalledTimes(1)
    expect(status(view)).toBe('Página 1 de 2')
    expect(next.getDocument).toHaveBeenCalledWith({ url: 'otro.pdf' })
    expect(getDocument).toHaveBeenCalledTimes(1)
    expect(library).toBeDefined()
  })

  it('pasa una copia de los datos binarios', async () => {
    const bytes = new Uint8Array([1, 2, 3])
    const buffer = new Uint8Array([4, 5]).buffer
    const first = await show({}, { src: bytes })
    const given = (first.getDocument.mock.calls[0] as unknown as [{ data: Uint8Array }])[0].data
    expect([...given]).toEqual([1, 2, 3])
    expect(given).not.toBe(bytes)
    const second = await show({}, { src: buffer })
    const copy = (second.getDocument.mock.calls[0] as unknown as [{ data: Uint8Array }])[0].data
    expect([...copy]).toEqual([4, 5])
    expect(copy.buffer).not.toBe(buffer)
  })

  it('un avance rápido cancela el dibujo en curso y solo termina el último', async () => {
    const { view, renders } = await show({ manualRender: true })
    renders[0].done.resolve()
    await flushPromises()
    await view.get('button[aria-label="Página siguiente"]').trigger('click')
    await view.get('button[aria-label="Página siguiente"]').trigger('click')
    await flushPromises()
    expect(status(view)).toBe('Página 3 de 3')
    expect(renders[1].cancel).toHaveBeenCalled()
    renders[2].done.resolve()
    await flushPromises()
    expect(view.emitted('error')).toBeUndefined()
    expect(view.find('.alert').exists()).toBe(false)
  })

  it('un error de dibujo que no es cancelación cae en error', async () => {
    const { view, renders } = await show({ manualRender: true })
    renders[0].done.reject(new Error('lienzo roto'))
    await flushPromises()
    expect(view.emitted('error')).toHaveLength(1)
    expect(view.findComponent(NebulaAlert).exists()).toBe(true)
  })

  it('pone el texto de la página en un contenedor solo para lectores', async () => {
    const { view } = await show({ texts: ['Hola|mundo  ', 'Segunda página'] })
    const text = view.get('[role="group"]')
    expect(text.classes()).toContain('sr-only')
    expect(text.text()).toBe('Hola mundo')
    expect(text.attributes('aria-label')).toBe('Texto de la página')
    await click(view, 'Página siguiente')
    expect(view.get('[role="group"]').text()).toBe('Segunda página')
  })

  it('una página sin texto, o con texto que falla, lo declara', async () => {
    const empty = await show({ texts: [''] })
    expect(empty.view.get('[role="group"]').text()).toBe('Esta página no tiene texto disponible')
    const broken = await show({ textFails: true })
    expect(broken.view.get('[role="group"]').text()).toBe('Esta página no tiene texto disponible')
  })

  it('el texto de una página enorme se recorta', async () => {
    const { view } = await show({ texts: ['a'.repeat(80_000)] })
    expect(view.get('[role="group"]').text()).toHaveLength(50_000)
  })

  it('el tamaño del lienzo sigue la escala y se acota', async () => {
    const small = await show({}, { scale: 2 })
    expect(small.renders[0].viewport).toEqual({ width: 200, height: 400 })
    expect((small.view.get('canvas').element as HTMLCanvasElement).style.width).toBe('200px')
    const high = await show({}, { scale: 99 })
    expect(high.renders[0].viewport.width).toBe(400)
    const low = await show({}, { scale: 0 })
    expect(low.renders[0].viewport.width).toBe(25)
    const invalid = await show({}, { scale: Number.NaN })
    expect(invalid.renders[0].viewport.width).toBe(100)
  })

  it('una página enorme conserva la proporción dentro del tope de píxeles', async () => {
    const { view, renders } = await show({ size: { width: 14_400, height: 14_400 } })
    const canvas = view.get('canvas').element as HTMLCanvasElement
    expect(renders[0].viewport.width).toBeLessThan(14_400)
    expect(canvas.width * canvas.height).toBeLessThanOrEqual(16_777_216)
    expect(canvas.width).toBe(canvas.height)
  })

  it('cambiar scale vuelve a dibujar', async () => {
    const { view, renders } = await show()
    await view.setProps({ scale: 2 })
    await flushPromises()
    expect(renders).toHaveLength(2)
    expect(renders[1].viewport.width).toBe(200)
  })

  it('desmontar cancela el dibujo y destruye la tarea', async () => {
    const { view, renders, destroy } = await show({ manualRender: true })
    view.unmount()
    expect(renders[0].cancel).toHaveBeenCalled()
    expect(destroy).toHaveBeenCalledOnce()
    await flushPromises()
  })

  it('desmontar antes de terminar de cargar no emite nada ni deja tareas', async () => {
    const env = fake()
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    const view = mount(NebulaDocumentViewer, { props: { src: 'a.pdf' }, attachTo: document.body })
    await flushPromises()
    view.unmount()
    env.open.resolve(env.doc)
    await flushPromises()
    expect(view.emitted('load')).toBeUndefined()
    expect(env.destroy).toHaveBeenCalled()
  })

  it('un destroy que rechaza no genera error', async () => {
    const { view, destroy } = await show()
    destroy.mockReturnValue(Promise.reject(new Error('ya destruida')))
    view.unmount()
    await flushPromises()
    expect(destroy).toHaveBeenCalled()
  })

  it('los textos siguen el idioma', async () => {
    setLocale('en')
    const { view } = await show()
    expect(status(view)).toBe('Page 1 of 3')
    expect(view.get('section').attributes('aria-label')).toBe('Document viewer')
    expect(view.find('button[aria-label="Next page"]').exists()).toBe(true)
  })

  it('go ignora órdenes mientras no hay documento abierto', async () => {
    const env = fake()
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    const view = mount(NebulaDocumentViewer, { props: { src: 'a.pdf' }, attachTo: document.body })
    await view.get('section').trigger('keydown', { key: 'End' })
    expect(view.emitted('update:page')).toBeUndefined()
  })

  it('cambiar src con un dibujo en vuelo no produce un error espurio', async () => {
    const env = fake()
    const gate = deferred<PdfPage>()
    env.doc.getPage = () => gate.promise
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    env.open.resolve(env.doc)
    const view = mount(NebulaDocumentViewer, { props: { src: 'a.pdf' }, attachTo: document.body })
    await flushPromises()
    const next = fake({ pages: 2 })
    configurePdfViewer({ load: () => Promise.resolve(next.library) })
    next.open.resolve(next.doc)
    await view.setProps({ src: 'b.pdf' })
    gate.reject(new Error('Worker was destroyed'))
    await flushPromises()
    expect(view.emitted('error')).toBeUndefined()
    expect(status(view)).toBe('Página 1 de 2')
  })

  it('el texto se corta al llegar al máximo sin armar todo el acumulado', async () => {
    const big = 'x'.repeat(30_000)
    const env = fake({ texts: [`${big}|${big}|${big}|${big}`] })
    let reads = 0
    const items = ['a', 'b', 'c', 'd'].map((letter) => ({
      get str() {
        reads += 1
        return big + letter
      },
    }))
    const original = env.doc.getPage
    env.doc.getPage = async (n) => ({ ...(await original(n)), getTextContent: () => Promise.resolve({ items }) })
    configurePdfViewer({ load: () => Promise.resolve(env.library) })
    env.open.resolve(env.doc)
    const view = mount(NebulaDocumentViewer, { props: { src: 'a.pdf' }, attachTo: document.body })
    await flushPromises()
    expect(view.get('[role="group"]').text()).toHaveLength(50_000)
    expect(reads).toBe(2)
  })

  it('getDocument recibe solo la fuente: la dependencia ya no tiene opciones de evaluación ni de scripts', async () => {
    const { getDocument } = await show({}, { src: new Uint8Array([1]) })
    expect(Object.keys(getDocument.mock.calls[0][0])).toEqual(['data'])
    const remote = await show()
    expect(remote.getDocument.mock.calls[0][0]).toEqual({ url: 'doc.pdf' })
    const dependency = resolve(__dirname, '../../../node_modules/pdfjs-dist')
    const types = readFileSync(resolve(dependency, 'types/src/display/api.d.ts'), 'utf8')
    const parameters = types.slice(types.indexOf('export type DocumentInitParameters'), types.indexOf('export type OnProgressParameters'))
    expect(parameters).not.toMatch(/isEvalSupported|enableScripting/)
    const code = readFileSync(resolve(dependency, 'build/pdf.mjs'), 'utf8')
    expect(code).not.toMatch(/\beval\(|new Function\(/)
  })

  it('page y scale como texto numérico se aceptan', async () => {
    const { view, renders } = await show({}, { page: '3', scale: '2' })
    expect(status(view)).toBe('Página 3 de 3')
    expect(renders[0].viewport.width).toBe(200)
    await view.setProps({ page: '1' })
    await flushPromises()
    expect(status(view)).toBe('Página 1 de 3')
  })

  it('page o scale con texto no numérico se tratan como no válidos', async () => {
    const { view, renders } = await show({}, { page: 'abc', scale: 'x' })
    expect(status(view)).toBe('Página 1 de 3')
    expect(renders[0].viewport.width).toBe(100)
  })
})
