import { afterEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import NebulaPopover from '../src/components/NebulaPopover.vue'
import { resetLayers } from '../src/utils/layers'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'
import { escape, node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

async function host(props: Record<string, unknown> = {}, content = () => h('input', { class: 'campo' })) {
  const open = ref(false)
  const view = mount(
    defineComponent({
      render: () =>
        h('div', [
          h(
            NebulaPopover,
            { ...props, modelValue: open.value, 'onUpdate:modelValue': (value: boolean) => (open.value = value) },
            {
              trigger: ({ toggle }: { toggle: () => void }) => h('button', { class: 'abre', onClick: toggle }, 'Ver'),
              default: content,
            },
          ),
          h('button', { class: 'afuera' }, 'Otro'),
        ]),
    }),
    { attachTo: document.body },
  )
  const trigger = view.find('.abre').element as HTMLButtonElement
  return { open, view, trigger }
}

async function reveal(trigger: HTMLButtonElement): Promise<HTMLElement> {
  trigger.focus()
  trigger.click()
  await flushPromises()
  return node('[role="dialog"]')!
}

const press = (target: Element) => target.dispatchEvent(new Event('pointerdown', { bubbles: true }))

async function tab(shiftKey = false): Promise<KeyboardEvent> {
  const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })
  document.activeElement!.dispatchEvent(event)
  await flushPromises()
  return event
}

const rect = (top: number, left = 100) => ({ top, left, bottom: top + 30, right: left + 80, width: 80, height: 30, x: left, y: top }) as DOMRect

describe('NebulaPopover', () => {
  it('el disparador declara su estado y la superficie que controla', async () => {
    const { trigger } = await host()
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(trigger.hasAttribute('aria-controls')).toBe(false)
    const surface = await reveal(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(trigger.getAttribute('aria-controls')).toBe(surface.id)
    expect(surface.getAttribute('aria-label')).toBe('Contenido emergente')
    expect(surface.hasAttribute('aria-modal')).toBe(false)
    expect(document.activeElement).toBe(surface)
  })

  it('el disparador alterna', async () => {
    const { trigger, open } = await host()
    await reveal(trigger)
    trigger.click()
    await flushPromises()
    expect(open.value).toBe(false)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })

  it.each(['botón de cerrar', 'Escape'])('el %s cierra y devuelve el foco al disparador', async (via) => {
    const { trigger, open } = await host()
    await reveal(trigger)
    if (via === 'Escape') await escape()
    else node('.popover-close')!.click()
    await flushPromises()
    expect(open.value).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })

  it('pulsar fuera cierra sin mover el foco', async () => {
    const { trigger, open, view } = await host()
    await reveal(trigger)
    node('.campo')!.focus()
    const focus = vi.spyOn(trigger, 'focus')
    press(view.find('.afuera').element)
    await flushPromises()
    expect(open.value).toBe(false)
    expect(focus).not.toHaveBeenCalled()
  })

  it('pulsar dentro o en el disparador no cierra', async () => {
    const { trigger, open } = await host()
    await reveal(trigger)
    press(node('.campo')!)
    press(trigger)
    await flushPromises()
    expect(open.value).toBe(true)
  })

  it('cerrado desde fuera con el foco dentro, lo devuelve al disparador', async () => {
    const { trigger, open } = await host()
    await reveal(trigger)
    node('.campo')!.focus()
    open.value = false
    await flushPromises()
    expect(document.activeElement).toBe(trigger)
  })

  it('Tab desde el último elemento cierra y deja seguir desde el disparador', async () => {
    const { trigger, open } = await host()
    await reveal(trigger)
    node('.campo')!.focus()
    const event = await tab()
    expect(open.value).toBe(false)
    expect(event.defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })

  it('Mayús+Tab desde la superficie vuelve al disparador', async () => {
    const { trigger, open } = await host()
    await reveal(trigger)
    const event = await tab(true)
    expect(open.value).toBe(false)
    expect(event.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(trigger)
  })

  it('Tab entre elementos de la superficie no la cierra', async () => {
    const { trigger, open } = await host()
    await reveal(trigger)
    node('.popover-close')!.focus()
    await tab()
    expect(open.value).toBe(true)
  })

  it('sin contenido enfocable, Tab desde la superficie no descartable vuelve al disparador sin cerrar', async () => {
    const { trigger, open } = await host({ dismissible: false }, () => h('p', 'Texto'))
    await reveal(trigger)
    await tab()
    expect(open.value).toBe(true)
    expect(document.activeElement).toBe(trigger)
  })

  it('no descartable: sin botón, ni Escape ni el clic fuera la cierran', async () => {
    const { trigger, open, view } = await host({ dismissible: false })
    await reveal(trigger)
    expect(node('.popover-close')).toBeNull()
    await escape()
    press(view.find('.afuera').element)
    await flushPromises()
    expect(open.value).toBe(true)
  })

  it('se voltea hacia arriba cuando abajo no cabe', async () => {
    const { trigger, view } = await host()
    vi.spyOn(view.find('.popover-host').element, 'getBoundingClientRect').mockReturnValue(rect(window.innerHeight - 40))
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(200)
    const surface = await reveal(trigger)
    expect(surface.classList).toContain('at-top')
    expect(parseFloat(surface.style.top)).toBe(window.innerHeight - 40 - 8 - 200)
  })

  it('recalcula al cambiar el lado o la separación', async () => {
    const anchor = document.body.appendChild(document.createElement('div'))
    vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue(rect(300, 300))
    const view = mount(NebulaPopover, { props: { modelValue: true, anchor, offset: 4 }, attachTo: document.body })
    await flushPromises()
    const surface = node('[role="dialog"]')!
    expect(surface.style.top).toBe('334px')
    await view.setProps({ offset: 20 })
    expect(surface.style.top).toBe('350px')
    await view.setProps({ placement: 'right' })
    expect(surface.classList).toContain('at-right')
    expect(surface.style.left).toBe('400px')
  })

  it('con ancla externa recibe el foco y marca el ancla como controlada', async () => {
    const anchor = document.body.appendChild(document.createElement('button'))
    const view = mount(NebulaPopover, { props: { modelValue: false, anchor }, attrs: { 'aria-label': 'Paso 1' }, attachTo: document.body })
    anchor.focus()
    await view.setProps({ modelValue: true })
    await flushPromises()
    expect(document.activeElement).toBe(node('[role="dialog"]'))
    expect(anchor.getAttribute('aria-expanded')).toBe('true')
    expect(anchor.getAttribute('aria-controls')).toBe(node('[role="dialog"]')!.id)
    expect(node('[role="dialog"]')!.getAttribute('aria-label')).toBe('Paso 1')
    press(anchor)
    expect(view.emitted('update:modelValue')).toBeUndefined()
    await escape()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
    expect(document.activeElement).toBe(anchor)
  })

  it('traduce el botón de cerrar', async () => {
    mount(NebulaPopover, {
      props: { modelValue: true },
      global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } },
      attachTo: document.body,
    })
    await flushPromises()
    expect(node('.popover-close')!.getAttribute('aria-label')).toBe('Close')
    expect(node('[role="dialog"]')!.getAttribute('aria-label')).toBe('Popup content')
    expect(node('.popover-close svg.lucide-x')).not.toBeNull()
  })

  it('dismissible se lee en vivo: pasar a descartable después de abrir habilita Escape', async () => {
    const anchor = document.body.appendChild(document.createElement('button'))
    const view = mount(NebulaPopover, { props: { modelValue: true, anchor, dismissible: false }, attachTo: document.body })
    await flushPromises()
    await escape()
    expect(view.emitted('update:modelValue')).toBeUndefined()
    await view.setProps({ dismissible: true })
    await escape()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
  })

  it('con ancla externa el estado del ancla sigue la apertura y se retira al cerrar', async () => {
    const anchor = document.body.appendChild(document.createElement('button'))
    const view = mount(NebulaPopover, { props: { modelValue: false, anchor }, attachTo: document.body })
    await flushPromises()
    expect(anchor.getAttribute('aria-expanded')).toBe('false')
    await view.setProps({ modelValue: true })
    await flushPromises()
    expect(anchor.getAttribute('aria-expanded')).toBe('true')
    view.unmount()
    expect(anchor.hasAttribute('aria-expanded')).toBe(false)
    expect(anchor.hasAttribute('aria-controls')).toBe(false)
  })

  it('un clic en un aviso no cierra el popover', async () => {
    const { trigger, open } = await host()
    await reveal(trigger)
    const toast = document.body.appendChild(document.createElement('div'))
    toast.setAttribute('data-toast-host', '')
    toast.innerHTML = '<article><button>Cerrar notificación</button></article>'
    press(toast.querySelector('button')!)
    await flushPromises()
    expect(open.value).toBe(true)
  })

  it('con el ancla fuera de pantalla se cierra al desplazar; sin descartar, sigue pegado al borde', async () => {
    const anchor = document.body.appendChild(document.createElement('button'))
    let box = rect(100)
    anchor.getBoundingClientRect = () => box
    const view = mount(NebulaPopover, { props: { modelValue: true, anchor }, attachTo: document.body })
    await flushPromises()
    box = rect(-500)
    window.dispatchEvent(new Event('scroll'))
    await flushPromises()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
    const fixed = mount(NebulaPopover, { props: { modelValue: true, anchor, dismissible: false }, attachTo: document.body })
    await flushPromises()
    window.dispatchEvent(new Event('scroll'))
    await flushPromises()
    expect(fixed.emitted('update:modelValue')).toBeUndefined()
  })
})
