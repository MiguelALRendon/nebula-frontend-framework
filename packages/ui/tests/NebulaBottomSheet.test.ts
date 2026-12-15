import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import NebulaBottomSheet from '../src/components/NebulaBottomSheet.vue'
import { resetLayers } from '../src/utils/layers'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'
import { escape, levelOf, node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

const HEIGHT = 400

function onViewport(mobile: boolean): void {
  vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: mobile, addEventListener: () => undefined, removeEventListener: () => undefined } as never)
}

async function open(props: Record<string, unknown> = {}, slots = {}, mobile = true) {
  onViewport(mobile)
  const view = mount(NebulaBottomSheet, { props: { modelValue: true, title: 'Opciones', ...props }, slots, attachTo: document.body })
  await flushPromises()
  const panel = node('.sheet')
  if (panel) Object.defineProperty(panel, 'offsetHeight', { value: HEIGHT })
  return view
}

function pointer(target: EventTarget, type: string, clientY: number, time: number): void {
  const event = new PointerEvent(type, { clientY, bubbles: true })
  Object.defineProperty(event, 'timeStamp', { value: time })
  target.dispatchEvent(event)
}

async function drag(distance: number, duration: number, release = 'pointerup'): Promise<void> {
  pointer(node('.sheet-handle')!, 'pointerdown', 100, 0)
  pointer(window, 'pointermove', 100 + distance, duration)
  await flushPromises()
  pointer(window, release, 100 + distance, duration)
  await flushPromises()
}

const shift = () => node('.sheet')!.style.translate

describe('NebulaBottomSheet', () => {
  it('cerrada no pinta hoja ni velo', async () => {
    await open({ modelValue: false })
    expect(node('[role="dialog"]')).toBeNull()
    expect(node('.sheet-scrim')).toBeNull()
  })

  it('es un diálogo modal con el título como nombre, asa descrita y botón de cerrar', async () => {
    await open()
    const panel = node('.sheet')!
    expect(panel.getAttribute('role')).toBe('dialog')
    expect(panel.getAttribute('aria-modal')).toBe('true')
    expect(panel.getAttribute('aria-label')).toBe('Opciones')
    expect(panel.querySelector('h3')!.textContent).toBe('Opciones')
    expect(node('.sheet-handle')!.getAttribute('title')).toBe('Arrastra hacia abajo para cerrar')
    expect(node('.sheet-handle svg')).not.toBeNull()
    expect(node('.sheet-close')!.getAttribute('aria-label')).toBe('Cerrar hoja')
    expect(node('.sheet-layer')!.classList).toContain('mobile')
    expect(panel.querySelector('footer')).toBeNull()
  })

  it('en pantallas mayores es un panel sin asa', async () => {
    await open({}, {}, false)
    expect(node('.sheet-handle')).toBeNull()
    expect(node('.sheet-layer')!.classList).not.toContain('mobile')
  })

  it('sin título usa el nombre del diccionario y pinta cuerpo y pie', async () => {
    await open({ title: undefined }, { default: '<p class="cuerpo">Uno</p>', footer: '<button class="pie">Ok</button>' })
    expect(node('.sheet')!.getAttribute('aria-label')).toBe('Hoja inferior')
    expect(node('h3')).toBeNull()
    expect(node('.sheet-body .cuerpo')).not.toBeNull()
    expect(node('.sheet-foot .pie')).not.toBeNull()
  })

  it('toma los textos del idioma inyectado', async () => {
    onViewport(true)
    mount(NebulaBottomSheet, { props: { modelValue: true }, global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } } })
    await flushPromises()
    expect(node('.sheet')!.getAttribute('aria-label')).toBe('Bottom sheet')
    expect(node('.sheet-close')!.getAttribute('aria-label')).toBe('Close sheet')
    expect(node('.sheet-handle')!.getAttribute('title')).toBe('Drag down to close')
  })

  it.each([
    ['el botón de cerrar', async () => node('.sheet-close')!.click()],
    ['el velo', async () => node('.sheet-scrim')!.click()],
    ['Escape', async () => escape()],
  ])('pide cerrarse con %s', async (_how, act) => {
    const view = await open()
    await act()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
  })

  it('un arrastre corto y lento la devuelve a su sitio', async () => {
    const view = await open()
    await drag(150, 1000)
    expect(view.emitted('update:modelValue')).toBeUndefined()
    expect(shift()).toBe('')
  })

  it('sigue al puntero sin transición y sin pasar de sus límites', async () => {
    await open()
    pointer(node('.sheet-handle')!, 'pointerdown', 100, 0)
    await flushPromises()
    expect(node('.sheet')!.classList).toContain('dragging')
    pointer(window, 'pointermove', 180, 100)
    await flushPromises()
    expect(shift()).toBe('0 80px')
    pointer(window, 'pointermove', 20, 200)
    await flushPromises()
    expect(shift()).toBe('')
    pointer(window, 'pointermove', 900, 300)
    await flushPromises()
    expect(shift()).toBe(`0 ${HEIGHT}px`)
    pointer(window, 'pointercancel', 900, 310)
    await flushPromises()
  })

  it.each([
    ['más del 40 % de su altura', 161, 2000, undefined],
    ['un gesto rápido', 60, 100, undefined],
    ['el umbral que fije la aplicación', 90, 2000, 0.2],
  ])('se cierra al arrastrar %s', async (_how, distance, duration, closeThreshold) => {
    const view = await open(closeThreshold ? { closeThreshold } : {})
    await drag(distance, duration)
    expect(view.emitted('update:modelValue')).toEqual([[false]])
  })

  it.each([
    ['justo el 40 %', 160, 2000, 'pointerup'],
    ['hacia arriba con rapidez', -90, 50, 'pointerup'],
    ['un gesto cancelado', 300, 50, 'pointercancel'],
  ])('no se cierra con %s', async (_how, distance, duration, release) => {
    const view = await open()
    await drag(distance, duration, release)
    expect(view.emitted('update:modelValue')).toBeUndefined()
    expect(shift()).toBe('')
    expect(node('.sheet')!.classList).not.toContain('dragging')
  })

  it('si la aplicación no la cierra vuelve a su sitio', async () => {
    await open()
    await drag(300, 100)
    expect(node('.sheet')).not.toBeNull()
    expect(shift()).toBe('')
  })

  it('al reabrirse no conserva el desplazamiento', async () => {
    onViewport(true)
    const model = ref(true)
    mount(
      defineComponent({
        render: () => h(NebulaBottomSheet, { modelValue: model.value, 'onUpdate:modelValue': (value: boolean) => (model.value = value) }),
      }),
      { attachTo: document.body },
    )
    await flushPromises()
    Object.defineProperty(node('.sheet')!, 'offsetHeight', { value: HEIGHT })
    await drag(300, 100)
    expect(model.value).toBe(false)
    model.value = true
    await flushPromises()
    expect(shift()).toBe('')
  })

  it('queda en una capa sobre su velo y devuelve el foco al cerrar', async () => {
    const opener = document.body.appendChild(document.createElement('button'))
    opener.focus()
    const view = await open({ modelValue: false })
    await view.setProps({ modelValue: true })
    await flushPromises()
    expect(levelOf(node('.sheet-layer')!)).toBeGreaterThan(levelOf(node('.sheet-scrim')!))
    expect(node('.sheet')!.contains(document.activeElement)).toBe(true)
    await view.setProps({ modelValue: false })
    await flushPromises()
    expect(document.activeElement).toBe(opener)
  })

  it('soltar después de que el panel se haya cerrado no falla y deja la hoja en reposo', async () => {
    const view = await open()
    pointer(node('.sheet-handle')!, 'pointerdown', 100, 0)
    pointer(window, 'pointermove', 300, 100)
    await flushPromises()
    await view.setProps({ modelValue: false })
    await flushPromises()
    expect(node('.sheet')).toBeNull()
    pointer(window, 'pointerup', 300, 150)
    await flushPromises()
    await view.setProps({ modelValue: true })
    await flushPromises()
    expect(node('.sheet')!.style.translate).toBe('')
  })
})
