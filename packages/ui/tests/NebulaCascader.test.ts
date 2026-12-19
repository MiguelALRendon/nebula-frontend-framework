import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper, flushPromises } from '@vue/test-utils'
import { nextTick, h } from 'vue'
import NebulaIcon from '../src/components/NebulaIcon.vue'
import NebulaCascader from '../src/components/NebulaCascader.vue'
import { createI18n } from '../src/utils/i18n'
import { echoI18n, provideI18n } from './support/echo-i18n'
import { dialogLevel, escape, inDialog, levelOf, node } from './support/layers'

const TREE = [
  {
    value: 'mx',
    label: 'México',
    children: [
      {
        value: 'jal',
        label: 'Jalisco',
        children: [
          { value: 'gdl', label: 'Guadalajara' },
          { value: 'zap', label: 'Zapopan' },
        ],
      },
      { value: 'cdmx', label: 'Ciudad de México', children: [{ value: 'coy', label: 'Coyoacán' }] },
      { value: 'son', label: 'Sonora', disabled: true, children: [{ value: 'her', label: 'Hermosillo' }] },
    ],
  },
  { value: 'ca', label: 'Canadá', children: [{ value: 'on', label: 'Ontario', children: [{ value: 'tor', label: 'Toronto' }] }] },
  { value: 'xx', label: 'Sin datos', children: [] },
]

let wrapper: VueWrapper | undefined
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  vi.restoreAllMocks()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

const settle = async () => {
  for (let index = 0; index < 4; index += 1) await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

function cascader(props: Record<string, unknown> = {}, global: Record<string, unknown> = {}) {
  wrapper = mount(NebulaCascader, {
    props: {
      label: 'Ubicación',
      options: TREE,
      modelValue: [],
      'onUpdate:modelValue': (value: unknown) => wrapper!.setProps({ modelValue: value as string[] }),
      ...props,
    },
    global,
    attachTo: document.body,
  })
  return wrapper
}
const trigger = (w: VueWrapper) => w.find('button.cs-field')
const dialog = () => document.body.querySelector<HTMLElement>('[role=dialog]')
const columns = () => [...document.body.querySelectorAll<HTMLElement>('[role=tree]')]
const items = (level: number) => [...columns()[level].querySelectorAll<HTMLElement>('[role=treeitem]')]
const item = (label: string) =>
  [...document.body.querySelectorAll<HTMLElement>('[role=treeitem]')].find((node) => node.querySelector('.cs-text')!.textContent === label)!
const models = (w: VueWrapper) => w.emitted('update:modelValue')?.map((args) => args[0])
const open = async (w: VueWrapper) => {
  await trigger(w).trigger('click')
  await settle()
}
const click = async (label: string) => {
  item(label).click()
  await settle()
}
const press = async (key: string) => {
  const target = document.activeElement as HTMLElement
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
  target.dispatchEvent(event)
  await settle()
  return event
}
const focused = () => (document.activeElement as HTMLElement).querySelector('.cs-text')?.textContent

describe('NebulaCascader recorrido y elección', () => {
  it('elegir un nodo intermedio abre el siguiente nivel y no emite', async () => {
    const w = cascader()
    await open(w)
    await click('México')
    expect(columns()).toHaveLength(2)
    expect(models(w)).toBeUndefined()
    expect(dialog()).not.toBeNull()
  })

  it('cambiar de rama vacía los niveles inferiores', async () => {
    const w = cascader()
    await open(w)
    await click('México')
    await click('Jalisco')
    expect(columns()).toHaveLength(3)
    await click('Canadá')
    expect(columns()).toHaveLength(2)
    expect(items(1).map((node) => node.textContent!.trim())).toEqual(['Ontario'])
  })

  it('un nodo deshabilitado no responde', async () => {
    const w = cascader()
    await open(w)
    await click('México')
    expect(item('Sonora').getAttribute('aria-disabled')).toBe('true')
    await click('Sonora')
    expect(columns()).toHaveLength(2)
    expect(models(w)).toBeUndefined()
  })

  it('un nodo con hijos vacíos se comporta como hoja', async () => {
    const w = cascader()
    await open(w)
    expect(item('Sin datos').hasAttribute('aria-expanded')).toBe(false)
    await click('Sin datos')
    expect(models(w)).toEqual([['xx']])
  })

  it('elegir la hoja emite la ruta completa, cierra y devuelve el foco', async () => {
    const w = cascader()
    await open(w)
    await click('México')
    await click('Jalisco')
    await click('Guadalajara')
    expect(models(w)).toEqual([['mx', 'jal', 'gdl']])
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(trigger(w).element)
  })
})

describe('NebulaCascader ruta mostrada', () => {
  it('una ruta válida muestra las etiquetas con el separador', () => {
    expect(
      cascader({ modelValue: ['mx', 'jal', 'gdl'] })
        .find('.cs-value')
        .text(),
    ).toBe('México / Jalisco / Guadalajara')
  })

  it('una ruta obsoleta se muestra vacía sin error', () => {
    const w = cascader({ modelValue: ['mx', 'jal', 'nope'] })
    expect(w.find('.cs-value').text()).toBe('Seleccionar…')
    expect(w.find('.cs-value').classes()).toContain('is-empty')
  })

  it('una ruta que sigue más allá de una hoja se muestra vacía', () => {
    expect(
      cascader({ modelValue: ['xx', 'zz'] })
        .find('.cs-value')
        .classes(),
    ).toContain('is-empty')
  })

  it('una ruta que termina en un nodo intermedio se muestra vacía', () => {
    expect(
      cascader({ modelValue: ['mx', 'jal'] })
        .find('.cs-value')
        .classes(),
    ).toContain('is-empty')
  })

  it('sin valor muestra el placeholder de la aplicación o el del diccionario', () => {
    expect(cascader({ placeholder: 'Elige ciudad' }).find('.cs-value').text()).toBe('Elige ciudad')
    wrapper!.unmount()
    expect(cascader().find('.cs-value').text()).toBe('Seleccionar…')
  })

  it('un árbol vacío muestra «Sin opciones»', async () => {
    const w = cascader({ options: [] })
    await open(w)
    expect(dialog()!.querySelector('[role=status]')!.textContent).toBe('Sin opciones')
    expect(columns()).toHaveLength(0)
  })

  it('al abrir con una ruta válida se ven sus niveles y el foco queda en la hoja elegida', async () => {
    const w = cascader({ modelValue: ['mx', 'jal', 'zap'] })
    await open(w)
    expect(columns()).toHaveLength(3)
    expect(focused()).toBe('Zapopan')
    expect(item('Zapopan').getAttribute('aria-selected')).toBe('true')
    expect(item('Zapopan').querySelector('.n-icon')).not.toBeNull()
    expect(item('Guadalajara').getAttribute('aria-selected')).toBe('false')
    expect(item('Guadalajara').querySelector('.n-icon')).toBeNull()
  })

  it('al abrir con una ruta obsoleta se empieza en el primer nivel', async () => {
    const w = cascader({ modelValue: ['zz'] })
    await open(w)
    expect(columns()).toHaveLength(1)
    expect(focused()).toBe('México')
  })

  it('al abrir el foco salta los nodos deshabilitados iniciales', async () => {
    const w = cascader({
      options: [
        { value: 'a', label: 'A', disabled: true },
        { value: 'b', label: 'B' },
      ],
    })
    await open(w)
    expect(focused()).toBe('B')
  })
})

describe('NebulaCascader teclado y ARIA', () => {
  it('el disparador es un combobox que controla el diálogo', async () => {
    const w = cascader({ required: true })
    expect(trigger(w).attributes('role')).toBe('combobox')
    expect(trigger(w).attributes('aria-expanded')).toBe('false')
    expect(trigger(w).attributes('aria-controls')).toBeUndefined()
    expect(trigger(w).attributes('aria-required')).toBe('true')
    expect(w.find('.cs-label').text()).toContain('*')
    await open(w)
    expect(trigger(w).attributes('aria-expanded')).toBe('true')
    expect(trigger(w).attributes('aria-controls')).toBe(dialog()!.id)
    expect(dialog()!.getAttribute('aria-label')).toBe('Elegir una opción')
  })

  it('cada columna es un árbol con nombre de nivel y sus nodos llevan nivel, expansión y selección', async () => {
    const w = cascader()
    await open(w)
    await click('México')
    expect(columns().map((column) => column.getAttribute('aria-label'))).toEqual(['Nivel 1', 'Nivel 2'])
    expect(item('México').getAttribute('aria-level')).toBe('1')
    expect(item('México').getAttribute('aria-expanded')).toBe('true')
    expect(item('Canadá').getAttribute('aria-expanded')).toBe('false')
    expect(item('Jalisco').getAttribute('aria-level')).toBe('2')
    expect(item('México').querySelector('.n-icon')).not.toBeNull()
  })

  it('ArrowDown desde el disparador abre', async () => {
    const w = cascader()
    await trigger(w).trigger('keydown', { key: 'ArrowDown' })
    await settle()
    expect(dialog()).not.toBeNull()
  })

  it('↓ y ↑ se mueven dentro del nivel saltando deshabilitados y sin pasar de los extremos', async () => {
    const w = cascader()
    await open(w)
    await press('ArrowRight')
    expect(focused()).toBe('Jalisco')
    await press('ArrowDown')
    await press('ArrowDown')
    expect(focused()).toBe('Ciudad de México')
    await press('ArrowUp')
    await press('ArrowUp')
    await press('ArrowUp')
    expect(focused()).toBe('Jalisco')
  })

  it('Home y End van al primero y al último habilitado', async () => {
    const w = cascader()
    await open(w)
    await press('End')
    expect(focused()).toBe('Sin datos')
    await press('Home')
    expect(focused()).toBe('México')
  })

  it('→ entra al nivel siguiente y ← regresa al padre cerrando el nivel', async () => {
    const w = cascader()
    await open(w)
    await press('ArrowDown')
    await press('ArrowRight')
    expect(focused()).toBe('Ontario')
    expect(columns()).toHaveLength(2)
    await press('ArrowLeft')
    expect(focused()).toBe('Canadá')
    expect(columns()).toHaveLength(1)
  })

  it('← en el primer nivel no hace nada', async () => {
    const w = cascader()
    await open(w)
    await press('ArrowLeft')
    expect(focused()).toBe('México')
    expect(dialog()).not.toBeNull()
  })

  it('→ sobre una hoja no elige nada', async () => {
    const w = cascader()
    await open(w)
    await press('End')
    await press('ArrowRight')
    expect(models(w)).toBeUndefined()
    expect(dialog()).not.toBeNull()
  })

  it('Enter sobre un nodo con hijos entra y sobre una hoja elige', async () => {
    const w = cascader()
    await open(w)
    await press('Enter')
    await press('Enter')
    expect(focused()).toBe('Guadalajara')
    await press('ArrowDown')
    await press('Enter')
    expect(models(w)).toEqual([['mx', 'jal', 'zap']])
  })

  it('Espacio también elige', async () => {
    const w = cascader()
    await open(w)
    await press('End')
    await press(' ')
    expect(models(w)).toEqual([['xx']])
  })

  it('Escape cierra y devuelve el foco al disparador', async () => {
    const w = cascader()
    await open(w)
    const event = await press('Escape')
    expect(event.defaultPrevented).toBe(true)
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(trigger(w).element)
  })

  it('otra tecla no se intercepta', async () => {
    const w = cascader()
    await open(w)
    expect((await press('a')).defaultPrevented).toBe(false)
  })

  it('una tecla fuera de un nodo se ignora', async () => {
    const w = cascader()
    await open(w)
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    dialog()!.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('solo el nodo con foco es alcanzable con Tab', async () => {
    const w = cascader()
    await open(w)
    expect(items(0).map((node) => node.getAttribute('tabindex'))).toEqual(['0', '-1', '-1'])
  })

  it('un nivel donde todos están deshabilitados deja el foco en el diálogo y ningún nodo alcanzable', async () => {
    const w = cascader({ options: [{ value: 'a', label: 'A', disabled: true }] })
    await open(w)
    expect(document.activeElement).toBe(dialog())
    expect(items(0)[0].getAttribute('tabindex')).toBe('-1')
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    dialog()!.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('entrar a un nivel con todos los hijos deshabilitados deja el foco en el diálogo', async () => {
    const w = cascader({ options: [{ value: 'p', label: 'P', children: [{ value: 'h', label: 'H', disabled: true }] }] })
    await open(w)
    await press('ArrowRight')
    expect(document.activeElement).toBe(dialog())
  })

  it('H10: en un nivel todo deshabilitado ArrowLeft vuelve al padre', async () => {
    const w = cascader({ options: [{ value: 'p', label: 'P', children: [{ value: 'h', label: 'H', disabled: true }] }] })
    await open(w)
    await press('ArrowRight')
    expect(document.activeElement).toBe(dialog())
    const event = await press('ArrowLeft')
    expect(event.defaultPrevented).toBe(true)
    expect(focused()).toBe('P')
    expect(columns()).toHaveLength(1)
  })

  it('Escape cierra aunque el foco esté en el diálogo y no en un nodo', async () => {
    const w = cascader({ options: [] })
    await open(w)
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    dialog()!.dispatchEvent(event)
    await settle()
    expect(event.defaultPrevented).toBe(true)
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(trigger(w).element)
  })

  it('al abrir un nivel nuevo se recalcula la posición y el ancho', async () => {
    const w = cascader()
    await open(w)
    expect(dialog()!.style.width).toBe('200px')
    await click('México')
    expect(dialog()!.style.width).toBe('400px')
    await click('Jalisco')
    expect(dialog()!.style.width).toBe('600px')
    await press('ArrowLeft')
    expect(dialog()!.style.width).toBe('400px')
  })

  it('el clic en el disparador abierto cierra', async () => {
    const w = cascader()
    await open(w)
    await trigger(w).trigger('click')
    await settle()
    expect(dialog()).toBeNull()
  })

  it('Tab fuera del panel lo cierra', async () => {
    const outside = document.createElement('button')
    document.body.appendChild(outside)
    const w = cascader()
    await open(w)
    dialog()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    item('México').dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }))
    await settle()
    expect(dialog()).toBeNull()
  })

  it('deshabilitado no abre', async () => {
    const w = cascader({ disabled: true })
    expect(trigger(w).attributes('disabled')).toBeDefined()
    await trigger(w).trigger('keydown', { key: 'ArrowDown' })
    await settle()
    expect(dialog()).toBeNull()
  })

  it('el panel de escritorio se coloca con ancho por columnas', async () => {
    const w = cascader()
    await open(w)
    expect(dialog()!.style.width).toBe('200px')
    expect(dialog()!.classList.contains('is-mobile')).toBe(false)
    await click('México')
    await w.vm.$nextTick()
    expect(dialog()!.style.left).not.toBe('')
  })
})

describe('NebulaCascader móvil', () => {
  const asMobile = () =>
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query.includes('720'),
          media: query,
          onchange: null,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
          addListener: () => undefined,
          removeListener: () => undefined,
          dispatchEvent: () => false,
        }) as unknown as MediaQueryList,
    )

  it('en móvil el panel ocupa la pantalla y muestra un nivel a la vez', async () => {
    asMobile()
    const w = cascader()
    await open(w)
    expect(dialog()!.classList.contains('is-mobile')).toBe(true)
    expect(dialog()!.getAttribute('style')).toBe('z-index: calc(var(--z-layer-base) + 1);')
    expect(document.body.querySelector('.cs-back')).toBeNull()
    await click('México')
    expect(columns()).toHaveLength(1)
    expect(columns()[0].getAttribute('aria-label')).toBe('Nivel 2')
    expect(items(0)[0].getAttribute('aria-level')).toBe('2')
  })

  it('el botón Volver regresa al nivel anterior', async () => {
    asMobile()
    const w = cascader()
    await open(w)
    await click('México')
    await click('Jalisco')
    const back = document.body.querySelector<HTMLElement>('.cs-back')!
    expect(back.textContent).toContain('Volver')
    back.click()
    await settle()
    expect(columns()[0].getAttribute('aria-label')).toBe('Nivel 2')
    await click('Jalisco')
    await click('Zapopan')
    expect(models(w)).toEqual([['mx', 'jal', 'zap']])
  })
})

describe('NebulaCascader estados y textos', () => {
  it('el error se anuncia con alerta, icono y texto', () => {
    const w = cascader({ error: 'Elige una ciudad' })
    const note = w.find('.cs-note')
    expect(note.attributes('role')).toBe('alert')
    expect(note.text()).toBe('Elige una ciudad')
    expect(note.findComponent(NebulaIcon).props('name')).toBe('warning')
    expect(trigger(w).attributes('aria-invalid')).toBe('true')
    expect(trigger(w).attributes('aria-describedby')).toBe(note.attributes('id'))
  })

  it('sin error no hay nota ni marca inválida', () => {
    const w = cascader()
    expect(w.find('.cs-note').exists()).toBe(false)
    expect(trigger(w).attributes('aria-invalid')).toBeUndefined()
    expect(trigger(w).attributes('aria-describedby')).toBeUndefined()
  })

  it('con el diccionario eco salen del diccionario separador, nivel, vacío, diálogo y volver', async () => {
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({ matches: true, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }) as unknown as MediaQueryList,
    )
    const w = cascader({ modelValue: ['ca', 'on', 'tor'] }, { provide: provideI18n(echoI18n) })
    expect(w.find('.cs-value').text()).toBe('Canadá⟦nebula.cascader.separator⟧Ontario⟦nebula.cascader.separator⟧Toronto')
    await open(w)
    expect(dialog()!.getAttribute('aria-label')).toBe('⟦nebula.cascader.dialog⟧')
    expect(columns()[0].getAttribute('aria-label')).toBe('⟦nebula.cascader.level {"n":3}⟧')
    expect(document.body.querySelector('.cs-back')!.textContent).toContain('⟦nebula.cascader.back⟧')
    wrapper!.unmount()
    const empty = cascader({ options: [] }, { provide: provideI18n(echoI18n) })
    expect(empty.find('.cs-value').text()).toBe('⟦nebula.cascader.placeholder⟧')
    await open(empty)
    expect(dialog()!.textContent).toContain('⟦nebula.cascader.empty⟧')
  })

  it('en inglés se traducen los textos', async () => {
    const provide = provideI18n(createI18n({ locale: 'en' }))
    const w = cascader({ options: [] }, { provide })
    expect(w.find('.cs-value').text()).toBe('Select…')
    await open(w)
    expect(dialog()!.getAttribute('aria-label')).toBe('Choose an option')
    expect(dialog()!.textContent).toContain('No options')
    wrapper!.unmount()
    const full = cascader({}, { provide })
    await open(full)
    expect(columns()[0].getAttribute('aria-label')).toBe('Level 1')
    expect(createI18n({ locale: 'en' }).t('nebula.cascader.back')).toBe('Back')
    expect(createI18n({ locale: 'en' }).t('nebula.cascader.separator')).toBe(' / ')
  })

  it('usa down, right y check del registro sin Lucide directo', async () => {
    const w = cascader({ modelValue: ['xx'] })
    await open(w)
    const names = w.findAllComponents(NebulaIcon).map((icon) => icon.props('name'))
    expect(names).toEqual(expect.arrayContaining(['down', 'right', 'check']))
    const source = readFileSync(resolve(import.meta.dirname, '../src/components/NebulaCascader.vue'), 'utf8')
    expect(source).not.toMatch(/lucide|fetch|localStorage/)
  })
})

describe('NebulaCascader camino feliz', () => {
  it('país, estado y ciudad muestran la ruta en el disparador', async () => {
    const w = cascader()
    await open(w)
    await click('México')
    await click('Jalisco')
    await click('Guadalajara')
    expect(w.find('.cs-value').text()).toBe('México / Jalisco / Guadalajara')
  })
})

describe('NebulaCascader cierre táctil en móvil', () => {
  const asMobile = () =>
    vi
      .spyOn(window, 'matchMedia')
      .mockImplementation(
        (query: string) =>
          ({ matches: true, media: query, addEventListener: () => undefined, removeEventListener: () => undefined }) as unknown as MediaQueryList,
      )
  const closer = () => document.body.querySelector<HTMLElement>('.cs-close')
  const tapClose = async () => {
    closer()!.click()
    await settle()
  }

  it('está en todos los niveles y cierra sin elegir, devolviendo el foco al disparador', async () => {
    asMobile()
    const w = cascader()
    for (const path of [[], ['México'], ['México', 'Jalisco']]) {
      await open(w)
      for (const label of path) await click(label)
      expect(closer()!.textContent).toContain('Cerrar')
      await tapClose()
      expect(dialog()).toBeNull()
      expect(document.activeElement).toBe(trigger(w).element)
    }
    expect(models(w)).toBeUndefined()
  })

  it('también está con el árbol vacío', async () => {
    asMobile()
    const w = cascader({ options: [] })
    await open(w)
    await tapClose()
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(trigger(w).element)
  })

  it('en inglés dice Close', async () => {
    asMobile()
    const w = cascader({ options: [] }, { provide: provideI18n(createI18n({ locale: 'en' })) })
    await open(w)
    expect(closer()!.textContent).toContain('Close')
  })

  it('en escritorio no hay cabecera de cierre', async () => {
    const w = cascader()
    await open(w)
    expect(closer()).toBeNull()
  })
})

describe('NebulaCascader dentro de una ventana (capas)', () => {
  it('la superficie queda encima y el primer Escape la cierra solo a ella', async () => {
    const { view, open } = await inDialog(() => h(NebulaCascader, { label: 'País', options: [{ value: 'mx', label: 'México' }] }))
    node('.cs-field')!.click()
    await flushPromises()
    expect(levelOf(node('.cs-pop')!)).toBeGreaterThan(dialogLevel())
    await escape()
    expect(node('.cs-pop')).toBeNull()
    expect(open.value).toBe(true)
    await escape()
    expect(open.value).toBe(false)
    view.unmount()
  })
})
