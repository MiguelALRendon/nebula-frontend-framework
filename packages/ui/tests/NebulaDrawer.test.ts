import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { X } from '@lucide/vue'
import NebulaDrawer from '../src/components/NebulaDrawer.vue'
import { icons, registerIcons } from '../src/icons'
import { resetLayers } from '../src/utils/layers'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'
import { escape, levelOf, node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetLayers()
  document.body.innerHTML = ''
})

const open = (props: Record<string, unknown> = {}, slots = {}) =>
  mount(NebulaDrawer, { props: { modelValue: true, title: 'Detalle', ...props }, slots, attachTo: document.body })

describe('NebulaDrawer', () => {
  it('cerrado no pinta panel ni velo', async () => {
    open({ modelValue: false })
    await flushPromises()
    expect(node('[role="dialog"]')).toBeNull()
    expect(node('.drawer-scrim')).toBeNull()
  })

  it.each([
    [undefined, 'side-right'],
    ['right', 'side-right'],
    ['left', 'side-left'],
    ['arriba', 'side-right'],
  ])('con side %s usa %s', async (side, expected) => {
    open({ side })
    await flushPromises()
    expect(node('aside')!.classList).toContain(expected)
  })

  it('es un diálogo modal con el título como nombre y como encabezado', async () => {
    open()
    await flushPromises()
    const panel = node('aside')!
    expect(panel.getAttribute('role')).toBe('dialog')
    expect(panel.getAttribute('aria-modal')).toBe('true')
    expect(panel.getAttribute('aria-label')).toBe('Detalle')
    expect(panel.querySelector('h3')!.textContent).toBe('Detalle')
    expect(panel.querySelector('footer')).toBeNull()
    expect(panel.style.width).toBe('')
  })

  it('sin título usa el nombre del diccionario y no pinta encabezado', async () => {
    open({ title: undefined })
    await flushPromises()
    expect(node('aside')!.getAttribute('aria-label')).toBe('Panel lateral')
    expect(node('h3')).toBeNull()
  })

  it('pinta los slots de cabecera, cuerpo y pie y respeta el ancho', async () => {
    open(
      { width: '30rem' },
      { header: '<strong class="propio">Cabecera</strong>', default: '<p class="cuerpo">Cuerpo</p>', footer: '<button class="pie">Guardar</button>' },
    )
    await flushPromises()
    const panel = node('aside')!
    expect(panel.querySelector('.drawer-head .propio')).not.toBeNull()
    expect(panel.querySelector('h3')).toBeNull()
    expect(panel.querySelector('.drawer-body .cuerpo')).not.toBeNull()
    expect(panel.querySelector('.drawer-foot .pie')).not.toBeNull()
    expect(panel.style.width).toBe('30rem')
  })

  it.each(['.drawer-close', '.drawer-scrim'])('el clic en %s pide cerrar', async (selector) => {
    const view = open()
    await flushPromises()
    node(selector)!.click()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
    expect(view.emitted('close')).toHaveLength(1)
  })

  it('Escape pide cerrar', async () => {
    const view = open()
    await flushPromises()
    await escape()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
    expect(view.emitted('close')).toHaveLength(1)
  })

  it('el velo queda bajo el panel en la escala de capas', async () => {
    open()
    await flushPromises()
    expect(levelOf(node('.drawer-layer')!)).toBe(levelOf(node('.drawer-scrim')!) + 1)
  })

  it('toma el foco al abrir y lo devuelve al disparador al cerrar', async () => {
    const shown = ref(false)
    const host = mount(
      defineComponent({
        render: () =>
          h('div', [
            h('button', { class: 'abre', onClick: () => (shown.value = true) }, 'Abrir'),
            h(NebulaDrawer, { modelValue: shown.value, 'onUpdate:modelValue': (value: boolean) => (shown.value = value) }),
          ]),
      }),
      { attachTo: document.body },
    )
    const trigger = host.find('.abre').element as HTMLButtonElement
    trigger.focus()
    trigger.click()
    await flushPromises()
    expect(node('aside')!.contains(document.activeElement)).toBe(true)
    await escape()
    expect(shown.value).toBe(false)
    expect(document.activeElement).toBe(trigger)
  })

  it('traduce el botón de cerrar', async () => {
    mount(NebulaDrawer, {
      props: { modelValue: true },
      global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } },
      attachTo: document.body,
    })
    await flushPromises()
    expect(node('.drawer-close')!.getAttribute('aria-label')).toBe('Close panel')
    expect(node('aside')!.getAttribute('aria-label')).toBe('Side panel')
  })

  it('el icono de cerrar sale del registro y admite sustituirlo', async () => {
    open()
    await flushPromises()
    expect(node('.drawer-close svg.lucide-x')).not.toBeNull()
    registerIcons({ close: defineComponent({ render: () => h('svg', { class: 'animado' }) }) })
    await flushPromises()
    expect(node('.drawer-close svg.animado')).not.toBeNull()
    registerIcons({ close: X })
    expect(icons.close).toBe(X)
  })
})
