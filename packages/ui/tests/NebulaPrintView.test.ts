import { h } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import NebulaPrintView from '../src/components/NebulaPrintView.vue'
import NebulaButton from '../src/components/NebulaButton.vue'
import { NebulaPrintView as Exported } from '../src/index'
import { setLocale } from '../src/utils/i18n'

enableAutoUnmount(afterEach)

const root = document.documentElement
const printSpy = vi.fn()
const originalPrint = window.print

beforeEach(() => {
  printSpy.mockReset()
  Object.defineProperty(window, 'print', { value: printSpy, configurable: true, writable: true })
  root.removeAttribute('data-theme')
  document.title = 'Título original'
})
afterEach(() => {
  Object.defineProperty(window, 'print', { value: originalPrint, configurable: true, writable: true })
  root.removeAttribute('data-nebula-printing')
  root.removeAttribute('data-theme')
  setLocale('es')
})

const mountView = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  mount(NebulaPrintView, { props, slots: { default: '<p class="body">contenido</p>', ...slots } as never, attachTo: document.body })
const afterprint = () => window.dispatchEvent(new Event('afterprint'))
const target = (view: ReturnType<typeof mountView>) => view.get('.print-content')

describe('NebulaPrintView', () => {
  it('se exporta desde la raíz', () => {
    expect(Exported).toBe(NebulaPrintView)
  })

  it('pinta el contenido y un botón Imprimir con icono, sin marcas en reposo', () => {
    const view = mountView()
    expect(view.get('.body').text()).toBe('contenido')
    expect(view.get('button').text()).toBe('Imprimir')
    expect(view.findComponent(NebulaButton).props('icon')).toBe('printer')
    expect(target(view).attributes('data-nebula-print-target')).toBeUndefined()
    expect(root.hasAttribute('data-nebula-printing')).toBe(false)
  })

  it('el texto del botón sigue el idioma', () => {
    setLocale('en')
    expect(mountView().get('button').text()).toBe('Print')
  })

  it('showButton apagado no pinta botón ni el contenedor de acciones visible', () => {
    const view = mountView({ showButton: false })
    expect(view.find('button').exists()).toBe(false)
    expect(view.get('.print-actions').element.childElementCount).toBe(0)
  })

  it('pulsar Imprimir llama a window.print una vez y emite before-print antes', async () => {
    const order: string[] = []
    printSpy.mockImplementation(() => order.push('print'))
    const component = mount(NebulaPrintView, {
      props: { onBeforePrint: () => order.push('before') },
      slots: { default: 'x' },
      attachTo: document.body,
    })
    await component.get('button').trigger('click')
    await flushPromises()
    expect(printSpy).toHaveBeenCalledTimes(1)
    expect(order).toEqual(['before', 'print'])
  })

  it('mientras imprime marca el contenido y la página, fuerza el tema claro y cambia el título', async () => {
    root.setAttribute('data-theme', 'dark')
    let seen: Record<string, unknown> = {}
    const view = mountView({ documentTitle: 'Factura 42' })
    printSpy.mockImplementation(() => {
      seen = {
        target: target(view).attributes('data-nebula-print-target'),
        printing: root.getAttribute('data-nebula-printing'),
        theme: root.getAttribute('data-theme'),
        title: document.title,
      }
    })
    await view.get('button').trigger('click')
    await flushPromises()
    expect(seen).toEqual({ target: '', printing: '', theme: 'light', title: 'Factura 42' })
  })

  it('afterprint restaura atributos, título y tema, y emite after-print una sola vez', async () => {
    root.setAttribute('data-theme', 'dark')
    const view = mountView({ documentTitle: 'Factura 42' })
    await view.get('button').trigger('click')
    await flushPromises()
    afterprint()
    afterprint()
    await flushPromises()
    expect(root.hasAttribute('data-nebula-printing')).toBe(false)
    expect(root.getAttribute('data-theme')).toBe('dark')
    expect(document.title).toBe('Título original')
    expect(target(view).attributes('data-nebula-print-target')).toBeUndefined()
    expect(view.emitted('after-print')).toHaveLength(1)
  })

  it('sin tema previo lo quita al terminar', async () => {
    const view = mountView()
    await view.get('button').trigger('click')
    await flushPromises()
    expect(root.getAttribute('data-theme')).toBe('light')
    afterprint()
    await flushPromises()
    expect(root.hasAttribute('data-theme')).toBe(false)
  })

  it('sin documentTitle no toca el título', async () => {
    const view = mountView()
    await view.get('button').trigger('click')
    await flushPromises()
    expect(document.title).toBe('Título original')
  })

  it('una segunda llamada mientras imprime se ignora', async () => {
    let print!: () => Promise<void>
    const view = mountView({}, { actions: (scope: { print: () => Promise<void> }) => ((print = scope.print), 'x') })
    await print()
    await print()
    expect(printSpy).toHaveBeenCalledTimes(1)
    expect(view.emitted('before-print')).toHaveLength(1)
  })

  it('con dos instancias solo una queda marcada', async () => {
    const first = mountView()
    const second = mountView()
    await first.get('button').trigger('click')
    await flushPromises()
    await second.get('button').trigger('click')
    await flushPromises()
    expect(printSpy).toHaveBeenCalledTimes(1)
    expect(target(first).attributes('data-nebula-print-target')).toBe('')
    expect(target(second).attributes('data-nebula-print-target')).toBeUndefined()
  })

  it('si print lanza limpia, no emite after-print y print() rechaza', async () => {
    printSpy.mockImplementation(() => {
      throw new Error('bloqueado')
    })
    let print!: () => Promise<void>
    const view = mountView({}, { actions: (scope: { print: () => Promise<void> }) => ((print = scope.print), 'x') })
    await expect(print()).rejects.toThrow('bloqueado')
    expect(root.hasAttribute('data-nebula-printing')).toBe(false)
    expect(view.emitted('after-print')).toBeUndefined()
    printSpy.mockImplementation(() => undefined)
    await print()
    expect(printSpy).toHaveBeenCalledTimes(2)
  })

  it('el botón captura el error y avisa con console.warn', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    printSpy.mockImplementation(() => {
      throw new Error('bloqueado')
    })
    const view = mountView()
    await view.get('button').trigger('click')
    await flushPromises()
    expect(warn).toHaveBeenCalledOnce()
    expect(warn).toHaveBeenCalledWith('No se pudo imprimir.', expect.any(Error))
    expect(root.hasAttribute('data-nebula-printing')).toBe(false)
    warn.mockRestore()
  })

  it('el aviso de error sigue el idioma', async () => {
    setLocale('en')
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    printSpy.mockImplementation(() => {
      throw new Error('x')
    })
    const view = mountView()
    await view.get('button').trigger('click')
    await flushPromises()
    expect(warn).toHaveBeenCalledWith('Printing failed.', expect.any(Error))
    warn.mockRestore()
  })

  it('el slot actions recibe print y printing, y sustituye al botón', async () => {
    let scope!: { print: () => Promise<void>; printing: boolean }
    const view = mountView({ showButton: true }, { actions: (value: typeof scope) => ((scope = value), h('i', { class: 'mine' })) })
    expect(view.find('button').exists()).toBe(false)
    expect(view.find('.mine').exists()).toBe(true)
    expect(scope.printing).toBe(false)
    await scope.print()
    await flushPromises()
    expect(scope.printing).toBe(true)
    afterprint()
    await flushPromises()
    expect(scope.printing).toBe(false)
  })

  it('desmontar a media impresión restaura la página sin emitir after-print', async () => {
    const view = mountView({ documentTitle: 'Factura' })
    await view.get('button').trigger('click')
    await flushPromises()
    view.unmount()
    expect(root.hasAttribute('data-nebula-printing')).toBe(false)
    expect(document.title).toBe('Título original')
    expect(view.emitted('after-print')).toBeUndefined()
    const other = mountView()
    await other.get('button').trigger('click')
    await flushPromises()
    expect(printSpy).toHaveBeenCalledTimes(2)
  })

  it('un afterprint sin impresión en curso no hace nada', async () => {
    const view = mountView()
    afterprint()
    expect(view.emitted('after-print')).toBeUndefined()
  })

  describe('respaldo si el navegador no dispara afterprint', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('restaura tras el tiempo de espera si la ventana tiene el foco', async () => {
      vi.spyOn(document, 'hasFocus').mockReturnValue(true)
      root.setAttribute('data-theme', 'dark')
      const view = mountView({ documentTitle: 'Factura' })
      await view.get('button').trigger('click')
      await vi.advanceTimersByTimeAsync(0)
      expect(root.getAttribute('data-theme')).toBe('light')
      await vi.advanceTimersByTimeAsync(1500)
      expect(root.hasAttribute('data-nebula-printing')).toBe(false)
      expect(root.getAttribute('data-theme')).toBe('dark')
      expect(document.title).toBe('Título original')
      expect(view.emitted('after-print')).toHaveLength(1)
    })

    it('sin foco espera a que la ventana lo recupere', async () => {
      const focus = vi.spyOn(document, 'hasFocus').mockReturnValue(false)
      const view = mountView()
      await view.get('button').trigger('click')
      await vi.advanceTimersByTimeAsync(1500)
      expect(root.hasAttribute('data-nebula-printing')).toBe(true)
      focus.mockReturnValue(true)
      window.dispatchEvent(new Event('focus'))
      expect(root.hasAttribute('data-nebula-printing')).toBe(false)
      expect(view.emitted('after-print')).toHaveLength(1)
    })

    it('afterprint cancela el respaldo', async () => {
      vi.spyOn(document, 'hasFocus').mockReturnValue(true)
      const view = mountView()
      await view.get('button').trigger('click')
      await vi.advanceTimersByTimeAsync(0)
      afterprint()
      await vi.advanceTimersByTimeAsync(5000)
      expect(view.emitted('after-print')).toHaveLength(1)
    })

    it('desmontar cancela el respaldo', async () => {
      vi.spyOn(document, 'hasFocus').mockReturnValue(true)
      const view = mountView()
      await view.get('button').trigger('click')
      await vi.advanceTimersByTimeAsync(0)
      view.unmount()
      await vi.advanceTimersByTimeAsync(5000)
      expect(view.emitted('after-print')).toBeUndefined()
    })
  })
})
