import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { NebulaFormActions } from '../src'
import { setLocale } from '../src/utils/i18n'

const actions = (props: Record<string, unknown> = {}, slots: Record<string, string> = {}) => mount(NebulaFormActions, { props, slots })

enableAutoUnmount(afterEach)
afterEach(() => {
  setLocale('es')
  vi.unstubAllGlobals()
})

describe('NebulaFormActions', () => {
  it('emite save y cancel una vez por clic', async () => {
    const wrapper = actions({ dirty: true })
    await wrapper.find('.fa-save').trigger('click')
    await wrapper.find('.fa-cancel').trigger('click')
    expect(wrapper.emitted('save')).toHaveLength(1)
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.findAll('button').map((button) => button.attributes('type'))).toEqual(['button', 'button'])
  })

  it.each([
    [{}, true, false],
    [{ dirty: true }, false, false],
    [{ dirty: true, saving: true }, true, true],
    [{ dirty: true, disabled: true }, true, true],
  ])('con %o deshabilita guardar=%s y cancelar=%s', async (props, save, cancel) => {
    const wrapper = actions(props)
    expect(wrapper.find('.fa-save').attributes('disabled') !== undefined).toBe(save)
    expect(wrapper.find('.fa-cancel').attributes('disabled') !== undefined).toBe(cancel)
    await wrapper.find('.fa-save').trigger('click')
    expect(wrapper.emitted('save') === undefined).toBe(save)
  })

  it('mantiene la región de aviso montada y solo la llena con cambios', async () => {
    const wrapper = actions()
    const notice = wrapper.find('[role=status]')
    expect(notice.text()).toBe('')
    expect(notice.find('svg').exists()).toBe(false)
    await wrapper.setProps({ dirty: true })
    expect(notice.text()).toBe('Cambios sin guardar')
    expect(notice.find('svg.n-icon').exists()).toBe(true)
  })

  it('nombra el grupo y sus textos en cada idioma', async () => {
    const wrapper = actions({ dirty: true })
    const texts = () => [wrapper.find('[role=group]').attributes('aria-label'), ...wrapper.findAll('[role=status], button').map((node) => node.text())]
    expect(texts()).toEqual(['Acciones del formulario', 'Cambios sin guardar', 'Guardar', 'Cancelar'])
    setLocale('en')
    await nextTick()
    expect(texts()).toEqual(['Form actions', 'Unsaved changes', 'Save', 'Cancel'])
  })

  it('pinta el slot extra dentro de la barra', () => {
    expect(actions({}, { extra: '<span class="extra">Borrador</span>' }).find('[role=group] .extra').text()).toBe('Borrador')
  })

  it('reserva el alto medido en la raíz y en los contenedores con scroll, y lo retira al desmontar', async () => {
    let resize = () => {}
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback
        }
        observe() {}
        disconnect() {}
      },
    )
    const scroller = document.createElement('div')
    scroller.style.overflowY = 'auto'
    scroller.style.scrollPaddingBottom = '3px'
    const plain = document.createElement('div')
    scroller.append(plain)
    const host = document.createElement('div')
    plain.append(host)
    document.body.append(scroller)
    const wrapper = mount(NebulaFormActions, { attachTo: host })
    Object.defineProperty(wrapper.find('[role=group]').element, 'offsetHeight', { value: 88 })
    resize()
    for (const element of [scroller, document.documentElement]) expect(element.style.scrollPaddingBottom).toContain('88px')
    expect(plain.style.scrollPaddingBottom).toBe('')
    wrapper.unmount()
    expect(scroller.style.scrollPaddingBottom).toBe('3px')
    expect(document.documentElement.style.scrollPaddingBottom).toBe('')
    scroller.remove()
  })

  it('con varias barras reserva la suma de las visibles y restaura al irse la última', () => {
    const resizes: (() => void)[] = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resizes.push(callback)
        }
        observe() {}
        disconnect() {}
      },
    )
    const root = document.documentElement
    root.style.scrollPaddingBottom = '3px'
    const bar = (height: number) => {
      const wrapper = mount(NebulaFormActions, { attachTo: document.body })
      const size = { value: height }
      Object.defineProperty(wrapper.find('[role=group]').element, 'offsetHeight', { get: () => size.value })
      const resize = resizes.at(-1)!
      resize()
      return { wrapper, resize, size }
    }
    const reserved = () => root.style.scrollPaddingBottom

    const low = bar(50)
    const tall = bar(88)
    const hidden = bar(0)
    expect(reserved()).toContain('138px')
    low.resize()
    expect(reserved()).toContain('138px')

    tall.size.value = 0
    tall.resize()
    expect(reserved()).toContain('50px')
    low.size.value = 0
    low.resize()
    expect(reserved()).toBe('3px')
    tall.size.value = 88
    tall.resize()

    low.wrapper.unmount()
    expect(reserved()).toContain('88px')
    tall.wrapper.unmount()
    expect(reserved()).toBe('3px')
    hidden.wrapper.unmount()
    expect(reserved()).toBe('3px')

    const first = bar(60)
    const second = bar(70)
    first.wrapper.unmount()
    expect(reserved()).toContain('70px')
    second.wrapper.unmount()
    expect(reserved()).toBe('3px')
    root.style.scrollPaddingBottom = ''
  })

  it('apila cada barra sobre las visibles montadas antes para que no se tapen', async () => {
    const resizes: (() => void)[] = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resizes.push(callback)
        }
        observe() {}
        disconnect() {}
      },
    )
    const bar = (height: number) => {
      const wrapper = mount(NebulaFormActions, { attachTo: document.body })
      Object.defineProperty(wrapper.find('[role=group]').element, 'offsetHeight', { value: height })
      resizes.at(-1)!()
      return wrapper
    }
    const raise = (wrapper: ReturnType<typeof bar>) => (wrapper.find('[role=group]').element as HTMLElement).style.getPropertyValue('--fa-raise')
    const first = bar(50)
    const second = bar(70)
    const third = bar(60)
    await nextTick()
    expect([first, second, third].map(raise)).toEqual(['0px', '50px', '120px'])
    first.unmount()
    await nextTick()
    expect([second, third].map(raise)).toEqual(['0px', '70px'])
  })

  it('iguala el espaciador al alto de la barra y deja de observar al desmontar', async () => {
    const observed: Element[] = []
    const disconnect = vi.fn()
    let resize = () => {}
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback
        }
        observe(element: Element) {
          observed.push(element)
        }
        disconnect = disconnect
      },
    )
    const wrapper = actions()
    const bar = wrapper.find('[role=group]').element
    expect(observed).toEqual([bar])
    Object.defineProperty(bar, 'offsetHeight', { value: 88 })
    resize()
    await nextTick()
    expect(wrapper.find('.fa-space').attributes('style')).toBe('height: 88px;')
    expect(wrapper.find('.fa-space').attributes('aria-hidden')).toBe('true')
    wrapper.unmount()
    expect(disconnect).toHaveBeenCalledOnce()
  })

  it('desplaza el contenedor cuando un campo enfocado queda bajo la barra', async () => {
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0)
      return 0
    })
    const wrapper = mount(NebulaFormActions, { attachTo: document.body })
    const field = document.createElement('input')
    document.body.append(field)
    vi.spyOn(wrapper.find('[role=group]').element, 'getBoundingClientRect').mockReturnValue({ top: 200, bottom: 260, left: 0, right: 400 } as DOMRect)
    const place = (box: Partial<DOMRect>) => vi.spyOn(field, 'getBoundingClientRect').mockReturnValue(box as DOMRect)
    const scroller = document.documentElement
    scroller.scrollTop = 0
    place({ top: 150, bottom: 207, left: 10, right: 100 })
    field.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(scroller.scrollTop).toBe(7)
    place({ top: 150, bottom: 190, left: 10, right: 100 })
    field.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    place({ top: 150, bottom: 220, left: 500, right: 600 })
    field.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    place({ top: 270, bottom: 300, left: 10, right: 100 })
    field.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    wrapper.find('.fa-save').element.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(scroller.scrollTop).toBe(7)
    wrapper.unmount()
    place({ top: 150, bottom: 207, left: 10, right: 100 })
    field.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(scroller.scrollTop).toBe(7)
    field.remove()
  })
})
