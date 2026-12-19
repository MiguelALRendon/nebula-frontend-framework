import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import NebulaFloatingWindow from '../src/components/NebulaFloatingWindow.vue'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'

enableAutoUnmount(afterEach)
afterEach(() => {
  document.body.innerHTML = ''
})

const open = async (props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) => {
  const view = mount(NebulaFloatingWindow, {
    props: { modelValue: false, title: 'Detalle', ...props },
    slots: { default: '<p id="cuerpo">contenido</p>', footer: '<span id="pie">pie</span>' },
    global,
    attachTo: document.body,
  })
  await view.setProps({ modelValue: true })
  for (let turn = 0; turn < 4; turn += 1) await nextTick()
  return view
}
const dialog = () => document.body.querySelector<HTMLElement>('[role=dialog]')!

describe('NebulaFloatingWindow', () => {
  it('cerrada no pinta nada', () => {
    mount(NebulaFloatingWindow, { props: { modelValue: false, title: 'Detalle' }, attachTo: document.body })
    expect(document.body.querySelector('[role=dialog]')).toBeNull()
  })

  it('abierta se nombra con el título, es arrastrable y pinta contenido y pie', async () => {
    await open()
    expect(dialog().getAttribute('aria-label')).toBe('Detalle')
    expect(dialog().classList).toContain('s-md')
    expect(document.body.querySelector('.dh')!.classList.contains('grab')).toBe(true)
    expect(document.getElementById('cuerpo')!.textContent).toBe('contenido')
    expect(document.getElementById('pie')).not.toBeNull()
  })

  it('el tamaño sigue a la prop mientras está abierta', async () => {
    const view = await open({ size: 'sm' })
    expect(dialog().classList).toContain('s-sm')
    await view.setProps({ size: 'lg' })
    expect(dialog().classList).toContain('s-lg')
  })

  it('el botón de cerrar emite update:modelValue en falso', async () => {
    const view = await open()
    document.body.querySelector<HTMLElement>('[aria-label="Cerrar ventana"]')!.click()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
  })

  it('el botón de cerrar se traduce al inglés', async () => {
    await open({}, { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } })
    expect(document.body.querySelector('[aria-label="Close window"]')).not.toBeNull()
  })
})
