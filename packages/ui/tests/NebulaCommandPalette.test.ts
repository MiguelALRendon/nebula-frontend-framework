import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { NebulaCommandPalette, NebulaProvider } from '../src'
import { NebulaCommandPalette as Entry } from '../src/entries/nebula-command-palette'
import type { CommandAction, CommandChoice } from '../src'
import { listHotkeys, resetHotkeys } from '../src/utils/hotkeys'
import { resetLayers } from '../src/utils/layers'
import { lastPointer } from '../src/utils/pointer'
import { setLocale } from '../src/utils/i18n'
import type { NavGroup } from '../src/utils/shell/nav'
import { escape, node } from './support/layers'

enableAutoUnmount(afterEach)
afterEach(() => {
  resetHotkeys()
  resetLayers()
  setLocale('es')
  document.body.innerHTML = ''
})

const modules: NavGroup[] = [
  {
    label: 'General',
    items: [
      { id: 'home', label: 'Inicio', icon: 'home' },
      { id: 'tareas', label: 'Tareas' },
      { id: 'bloqueado', label: 'Bloqueado', disabled: true, children: [{ id: 'oculto', label: 'Oculto' }] },
    ],
  },
]

function harness(props: Record<string, unknown> = {}, start = true) {
  const open = ref(start)
  const picked: CommandChoice[] = []
  const run = vi.fn()
  const actions: CommandAction[] = [{ id: 'tema', label: 'Cambiar de tema', run }]
  const view = mount(
    defineComponent({
      render: () =>
        h(NebulaCommandPalette, {
          open: open.value,
          'onUpdate:open': (value: boolean) => (open.value = value),
          onSelect: (choice: CommandChoice) => picked.push(choice),
          modules,
          actions,
          ...props,
        }),
    }),
    { attachTo: document.body },
  )
  return { view, open, picked, run }
}

const field = () => node('input[role="combobox"]') as HTMLInputElement
const options = () => [...document.body.querySelectorAll<HTMLElement>('[role="option"]')]
const labels = () => options().map((option) => option.querySelector('.label')!.textContent)
const live = () => node('[role="status"]')!.textContent
const keyOnWindow = (key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  window.dispatchEvent(event)
  return event
}
const keyOnField = (key: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
  field().dispatchEvent(event)
  return event
}
async function type(text: string) {
  field().value = text
  field().dispatchEvent(new Event('input', { bubbles: true }))
  await flushPromises()
}

describe('NebulaCommandPalette apertura', () => {
  it('cerrada no pinta el diálogo', async () => {
    harness({}, false)
    await flushPromises()
    expect(node('[role="dialog"]')).toBeNull()
  })

  it('Ctrl+K y Cmd+K la abren y evitan la acción por defecto; sin modificador no', async () => {
    const { open } = harness({}, false)
    expect(keyOnWindow('k').defaultPrevented).toBe(false)
    expect(open.value).toBe(false)
    const ctrl = keyOnWindow('k', { ctrlKey: true })
    expect(ctrl.defaultPrevented).toBe(true)
    await flushPromises()
    expect(open.value).toBe(true)
    open.value = false
    await flushPromises()
    keyOnWindow('K', { metaKey: true })
    expect(open.value).toBe(true)
  })

  it('un keydown ya cancelado no la abre y abierta no se reabre ni emite', async () => {
    const { open, view } = harness({}, false)
    const cancelled = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true })
    cancelled.preventDefault()
    window.dispatchEvent(cancelled)
    expect(open.value).toBe(false)
    open.value = true
    await flushPromises()
    const emitted = view.findComponent(NebulaCommandPalette).emitted('update:open')
    keyOnWindow('k', { ctrlKey: true })
    expect(view.findComponent(NebulaCommandPalette).emitted('update:open')).toEqual(emitted)
  })

  it('declara su atajo en el registro y lo retira al desmontar, sin que Ctrl+K haga algo después', async () => {
    const { view, open } = harness({}, false)
    expect(listHotkeys().map((entry) => [entry.keys, entry.label])).toEqual([['Ctrl+K', 'Abrir la paleta de comandos']])
    view.unmount()
    expect(listHotkeys()).toEqual([])
    keyOnWindow('k', { ctrlKey: true })
    expect(open.value).toBe(false)
  })

  it('un atajo vacío o inválido la desactiva y no registra nada', async () => {
    for (const hotkey of ['', 'ctrl', 'raro+k']) {
      const { open, view } = harness({ hotkey }, false)
      keyOnWindow('k', { ctrlKey: true })
      expect(open.value).toBe(false)
      expect(listHotkeys()).toEqual([])
      view.unmount()
    }
  })

  it('acepta otro atajo y vuelve a registrarlo al cambiarlo', async () => {
    const hotkey = ref('mod+j')
    const open = ref(false)
    mount(
      defineComponent({
        render: () => h(NebulaCommandPalette, { open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value), hotkey: hotkey.value, modules }),
      }),
      { attachTo: document.body },
    )
    keyOnWindow('k', { ctrlKey: true })
    expect(open.value).toBe(false)
    keyOnWindow('j', { ctrlKey: true })
    expect(open.value).toBe(true)
    open.value = false
    hotkey.value = 'alt+p'
    await nextTick()
    expect(listHotkeys().map((entry) => entry.keys)).toEqual(['Alt+P'])
  })

  it('escala desde el último punto de interacción', async () => {
    lastPointer.x = 321
    lastPointer.y = 123
    mount(defineComponent({ render: () => h(NebulaCommandPalette, { open: true, modules }) }), {
      attachTo: document.body,
      global: { stubs: { transition: false } },
    })
    await flushPromises()
    expect(node('[role="dialog"]')!.style.transformOrigin).toBe('321px 123px')
  })

  it('el diálogo es de vidrio, modal, con nombre y capa propia', async () => {
    harness()
    await flushPromises()
    const dialog = node('[role="dialog"]')!
    expect(dialog.classList.contains('glass')).toBe(true)
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(dialog.getAttribute('aria-label')).toBe('Paleta de comandos')
    expect(dialog.closest<HTMLElement>('[data-modal-layer]')!.style.zIndex).toContain('--z-layer-base')
  })
})

describe('NebulaCommandPalette resultados', () => {
  it('lista módulos navegables y acciones sin los deshabilitados ni sus hijos', async () => {
    harness()
    await flushPromises()
    expect(labels()).toEqual(['Inicio', 'Tareas', 'Cambiar de tema'])
    expect(options()[0].textContent).toContain('General')
    expect(options().map((option) => option.querySelector('.kind')!.textContent)).toEqual(['Módulo', 'Módulo', 'Acción'])
  })

  it('filtra sin acentos ni mayúsculas y anuncia el número de resultados', async () => {
    harness()
    await flushPromises()
    expect(live()).toBe('3 resultados')
    await type('INICIO')
    expect(labels()).toEqual(['Inicio'])
    expect(live()).toBe('1 resultado')
  })

  it('no encuentra registros de negocio: muestra Sin resultados y lo anuncia', async () => {
    harness()
    await flushPromises()
    await type('Cliente Acme Corporation')
    expect(options()).toEqual([])
    expect(node('.empty')!.textContent).toBe('Sin resultados')
    expect(live()).toBe('Sin resultados')
  })

  it('borra la búsqueda al reabrir', async () => {
    const { open } = harness()
    await flushPromises()
    await type('tema')
    open.value = false
    await flushPromises()
    open.value = true
    await flushPromises()
    expect(field().value).toBe('')
    expect(options()).toHaveLength(3)
  })

  it('con miles de acciones solo pinta el máximo y avisa que hay más', async () => {
    const many = Array.from({ length: 5000 }, (_, index) => ({ id: `a${index}`, label: `Acción ${index}`, run: () => undefined }))
    harness({ actions: many, modules: [] })
    await flushPromises()
    expect(options()).toHaveLength(50)
    expect(node('.empty')!.textContent).toBe('Mostrando 50 de 5000. Escribe para acotar.')
    await type('Acción 4999')
    expect(options()).toHaveLength(1)
    expect(node('.empty')).toBeNull()
  })

  it('maxResults inválido vuelve al valor por defecto', async () => {
    const many = Array.from({ length: 80 }, (_, index) => ({ id: `a${index}`, label: `Acción ${index}`, run: () => undefined }))
    harness({ actions: many, modules: [], maxResults: -3 })
    await flushPromises()
    expect(options()).toHaveLength(50)
  })

  it('un texto largo sin espacios no rompe la lista', async () => {
    harness({ modules: [], actions: [{ id: 'x', label: 'X'.repeat(500), run: () => undefined }] })
    await flushPromises()
    expect(labels()[0]).toHaveLength(500)
  })
})

describe('NebulaCommandPalette teclado', () => {
  it('expone el patrón combobox con aria-activedescendant sobre una lista', async () => {
    harness()
    await flushPromises()
    expect(field().getAttribute('aria-controls')).toBe(node('[role="listbox"]')!.id)
    expect(field().getAttribute('aria-expanded')).toBe('true')
    expect(field().getAttribute('aria-autocomplete')).toBe('list')
    expect(field().getAttribute('aria-activedescendant')).toBe(options()[0].id)
    expect(options()[0].getAttribute('aria-selected')).toBe('true')
    expect(options()[1].getAttribute('aria-selected')).toBe('false')
  })

  it('el foco entra en el campo al abrir', async () => {
    harness()
    await flushPromises()
    expect(document.activeElement).toBe(field())
  })

  it('ArrowDown y Enter eligen el segundo resultado y emiten select con el módulo', async () => {
    const { picked, open } = harness()
    await flushPromises()
    expect(keyOnField('ArrowDown').defaultPrevented).toBe(true)
    await flushPromises()
    expect(field().getAttribute('aria-activedescendant')).toBe(options()[1].id)
    keyOnField('Enter')
    await flushPromises()
    expect(picked).toEqual([{ kind: 'module', item: modules[0].items[1] }])
    expect(open.value).toBe(false)
    expect(node('[role="dialog"]')).toBeNull()
  })

  it('una acción se ejecuta y además emite select', async () => {
    const { picked, run } = harness()
    await flushPromises()
    await type('tema')
    keyOnField('Enter')
    await flushPromises()
    expect(run).toHaveBeenCalledTimes(1)
    expect(picked[0].kind).toBe('action')
  })

  it('si la acción falla igual se cierra y emite select', async () => {
    const fail = vi.fn(() => {
      throw new Error('falla')
    })
    const { picked, open } = harness({ modules: [], actions: [{ id: 'f', label: 'Falla', run: fail }] })
    await flushPromises()
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    expect(() => keyOnField('Enter')).toThrow('falla')
    await flushPromises()
    expect(fail).toHaveBeenCalled()
    expect(picked).toHaveLength(1)
    expect(open.value).toBe(false)
  })

  it('ArrowUp da la vuelta al principio y ArrowDown al final', async () => {
    harness()
    await flushPromises()
    keyOnField('ArrowUp')
    await flushPromises()
    expect(field().getAttribute('aria-activedescendant')).toBe(options()[2].id)
    keyOnField('ArrowDown')
    await flushPromises()
    expect(field().getAttribute('aria-activedescendant')).toBe(options()[0].id)
  })

  it('con resultados cambiantes el elemento activo vuelve al primero', async () => {
    harness()
    await flushPromises()
    keyOnField('ArrowDown')
    await flushPromises()
    await type('t')
    expect(field().getAttribute('aria-activedescendant')).toBe(options()[0].id)
  })

  it('sin resultados Enter y las flechas no hacen nada y no hay descendiente activo', async () => {
    const { picked, open } = harness()
    await flushPromises()
    await type('zzzz')
    keyOnField('ArrowDown')
    keyOnField('Enter')
    await flushPromises()
    expect(picked).toEqual([])
    expect(open.value).toBe(true)
    expect(field().getAttribute('aria-activedescendant')).toBeNull()
  })

  it('otras teclas no se interceptan', async () => {
    harness()
    await flushPromises()
    expect(keyOnField('a').defaultPrevented).toBe(false)
  })

  it('Enter durante una composición de texto no elige', async () => {
    const { picked } = harness()
    await flushPromises()
    keyOnField('Enter', { isComposing: true })
    expect(picked).toEqual([])
  })

  it('Tab no saca el foco de la paleta', async () => {
    harness()
    await flushPromises()
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    field().dispatchEvent(tab)
    expect(node('[role="dialog"]')!.contains(document.activeElement)).toBe(true)
  })

  it('Escape cierra y devuelve el foco a quien la abrió', async () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const { open } = harness({}, false)
    open.value = true
    await flushPromises()
    expect(document.activeElement).toBe(field())
    await escape()
    expect(open.value).toBe(false)
    await flushPromises()
    expect(node('[role="dialog"]')).toBeNull()
    expect(document.activeElement).toBe(opener)
  })

  it('el clic en el velo cierra y el clic en el panel no', async () => {
    const { open } = harness()
    await flushPromises()
    node('[role="dialog"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()
    expect(open.value).toBe(true)
    node('.scrim')!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
    node('.scrim')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()
    expect(open.value).toBe(false)
  })
})

describe('NebulaCommandPalette puntero', () => {
  it('mover el puntero activa el resultado y el clic lo elige', async () => {
    const { picked } = harness()
    await flushPromises()
    options()[1].dispatchEvent(new MouseEvent('pointermove', { bubbles: true }))
    await flushPromises()
    expect(options()[1].getAttribute('aria-selected')).toBe('true')
    options()[1].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    await flushPromises()
    expect(picked[0]).toEqual({ kind: 'module', item: modules[0].items[1] })
  })

  it('mousedown sobre la lista no roba el foco del campo', async () => {
    harness()
    await flushPromises()
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    node('[role="listbox"]')!.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
  })
})

describe('NebulaCommandPalette textos y entradas', () => {
  it('traduce al inglés con el proveedor', async () => {
    mount(
      defineComponent({
        render: () => h(NebulaProvider, { locale: 'en', ambient: false }, () => h(NebulaCommandPalette, { open: true, modules, actions: [] })),
      }),
      { attachTo: document.body },
    )
    await flushPromises()
    expect(node('[role="dialog"]')!.getAttribute('aria-label')).toBe('Command palette')
    expect(field().placeholder).toBe('Search modules and actions…')
    expect(live()).toBe('2 results')
    await type('zz')
    expect(node('.empty')!.textContent).toBe('No results')
  })

  it('el sistema Mac muestra Cmd en el registro', async () => {
    const platform = vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
    harness({}, false)
    expect(listHotkeys()[0].keys).toBe('Cmd+K')
    platform.mockRestore()
  })

  it('la subruta reexporta el mismo componente', () => {
    expect(Entry).toBe(NebulaCommandPalette)
  })

  it('los módulos y acciones hostiles no rompen el montaje', async () => {
    const view: VueWrapper = harness({ modules: [null, 5, { label: 'G', items: [{ id: 1, label: null }] }], actions: [null, { id: 'x' }] }).view
    await flushPromises()
    expect(options()).toEqual([])
    expect(view.exists()).toBe(true)
  })
})
