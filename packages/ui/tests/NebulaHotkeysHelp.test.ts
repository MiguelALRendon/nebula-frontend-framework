import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import NebulaHotkeysHelp from '../src/components/NebulaHotkeysHelp.vue'
import { registerHotkey, resetHotkeys } from '../src/utils/hotkeys'
import { resetLayers } from '../src/utils/layers'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'
import { escape, node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetHotkeys()
  resetLayers()
  document.body.innerHTML = ''
})

async function open(props: Record<string, unknown> = {}) {
  const view = mount(NebulaHotkeysHelp, { props: { modelValue: true, ...props }, attachTo: document.body })
  await flushPromises()
  return view
}

const all = (selector: string) => [...document.body.querySelectorAll(selector)]
const texts = (selector: string) => all(selector).map((element) => element.textContent)
const keys = () => all('dt').map((row) => [...row.querySelectorAll('kbd')].map((key) => key.querySelector('[aria-hidden]')?.textContent))

describe('NebulaHotkeysHelp', () => {
  it('cerrado no pinta el diálogo', async () => {
    await open({ modelValue: false })
    expect(node('[role="dialog"]')).toBeNull()
  })

  it('lista el registro agrupado por ámbito, con los generales primero', async () => {
    registerHotkey({ keys: 'Ctrl+Enter', label: 'Guardar', scope: 'Formulario' })
    registerHotkey({ keys: 'T', label: 'Cambiar de tema' })
    registerHotkey({ keys: 'Esc', label: 'Descartar', scope: 'Formulario' })
    await open()
    expect(node('[role="dialog"]')!.getAttribute('aria-modal')).toBe('true')
    expect(node('[role="dialog"]')!.getAttribute('aria-label')).toBe('Atajos de teclado')
    expect(texts('h4')).toEqual(['Formulario'])
    expect(texts('dd')).toEqual(['Cambiar de tema', 'Guardar', 'Descartar'])
  })

  it('refleja altas y bajas mientras está abierto', async () => {
    await open()
    expect(node('.hotkeys-empty')!.textContent).toBe('No hay atajos de teclado')
    const unregister = registerHotkey({ keys: 'G', label: 'Ir' })
    await flushPromises()
    expect(texts('dd')).toEqual(['Ir'])
    unregister()
    await flushPromises()
    expect(node('dl')).toBeNull()
  })

  it('filtra por ámbito', async () => {
    registerHotkey({ keys: 'A', label: 'Uno', scope: 'x' })
    registerHotkey({ keys: 'B', label: 'Dos', scope: 'y' })
    await open({ scope: 'y' })
    expect(texts('dd')).toEqual(['Dos'])
  })

  it('items sustituye al registro y title al encabezado', async () => {
    registerHotkey({ keys: 'A', label: 'Del registro' })
    await open({ items: [{ keys: 'B', label: 'Propio' }], title: 'Ayuda' })
    expect(texts('dd')).toEqual(['Propio'])
    expect(node('[role="dialog"]')!.getAttribute('aria-label')).toBe('Ayuda')
    expect(node('.hotkeys')!.getAttribute('aria-label')).toBe('Ayuda')
  })

  it.each([
    ['Ctrl+K', ['Ctrl', 'K']],
    ['control + shift + P', ['Ctrl', 'Mayús', 'P']],
    ['Mayus+Alt+1', ['Mayús', 'Alt', '1']],
    ['Mayús+F1', ['Mayús', 'F1']],
    ['Ctrl K', ['Ctrl', 'K']],
    ['Ctrl++', ['Ctrl', '+']],
    ['+', ['+']],
    ['constructor', ['constructor']],
  ])('separa %s en teclas', async (combo, expected) => {
    await open({ items: [{ keys: combo, label: 'x' }] })
    expect(keys()).toEqual([expected])
  })

  it('toma los textos y los modificadores del idioma inyectado', async () => {
    mount(NebulaHotkeysHelp, {
      props: { modelValue: true, items: [{ keys: 'Shift+Alt+A', label: 'x' }] },
      global: { provide: { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) } },
    })
    await flushPromises()
    expect(node('[role="dialog"]')!.getAttribute('aria-label')).toBe('Keyboard shortcuts')
    expect(keys()).toEqual([['Shift', 'Alt', 'A']])
  })

  it.each([
    ['el botón de cerrar', async () => node('[aria-label="Cerrar ventana"]')!.click()],
    ['Escape', async () => escape()],
  ])('pide cerrarse con %s', async (_how, act) => {
    const view = await open()
    await act()
    expect(view.emitted('update:modelValue')).toEqual([[false]])
  })

  it('una combinación sin teclas no pinta fila ni grupo vacío', async () => {
    await open({
      items: [
        { keys: '', label: 'Fantasma', scope: 'Vacío' },
        { keys: '  ', label: 'Otro' },
        { keys: 'Ctrl + K', label: 'Buscar' },
      ],
    })
    expect(texts('dd')).toEqual(['Buscar'])
    expect(texts('h4')).toEqual([])
  })
})
