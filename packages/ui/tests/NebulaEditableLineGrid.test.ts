import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { NebulaEditableLineGrid, registerRegion } from '../src'
import { NebulaEditableLineGrid as Entry } from '../src/entries/nebula-editable-line-grid'
import type { LineColumn, LineRow } from '../src'
import { setLocale } from '../src/utils/i18n'

registerRegion({ id: 'test-de-lines', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const columns: LineColumn[] = [
  { key: 'desc', label: 'Descripción', required: true },
  {
    key: 'kind',
    label: 'Tipo',
    type: 'select',
    options: [
      { value: 'a', label: 'Alfa' },
      { value: 'b', label: 'Beta' },
    ],
  },
  { key: 'qty', label: 'Cantidad', type: 'number', required: true, total: true },
  { key: 'price', label: 'Precio', type: 'number', format: 'money' },
  { key: 'sub', label: 'Subtotal', compute: (row) => (Number(row.qty) || 0) * (Number(row.price) || 0), total: true, format: 'money' },
]
const initial = (): LineRow[] => [
  { id: 1, desc: 'Tornillos', kind: 'a', qty: 2, price: 5 },
  { id: 2, desc: 'Tuercas', kind: 'b', qty: 3, price: 10 },
]

let counter = 10
function harness(rows: LineRow[] = initial(), props: Record<string, unknown> = {}) {
  const model = ref<LineRow[]>(rows)
  const log: string[] = []
  const Host = defineComponent({
    setup: () => () =>
      h(NebulaEditableLineGrid, {
        modelValue: model.value,
        'onUpdate:modelValue': (value: LineRow[]) => (model.value = value),
        onAddLine: () => log.push('add'),
        onRemoveLine: (row: LineRow, index: number) => log.push(`remove:${row.id}:${index}`),
        rowKey: 'id',
        columns,
        newRow: () => ({ id: ++counter, desc: '', qty: 1 }),
        ...props,
      }),
  })
  const view = mount(Host, { attachTo: document.body })
  return { view, model, log }
}

const cell = (row: number, col: number) => `[data-cell="${row}-${col}"]`
const flush = async () => {
  await nextTick()
  await nextTick()
}
const press = async (view: VueWrapper, selector: string, key: string, init: KeyboardEventInit = {}) => {
  await view.get(selector).trigger('keydown', { key, bubbles: true, ...init })
  await flush()
}
const inertOf = (view: VueWrapper, row: number, col: number) => {
  const editor = view.get(`${cell(row, col)} .editor`).element as HTMLElement
  return editor.inert === true || editor.hasAttribute('inert')
}
async function type(view: VueWrapper, row: number, col: number, text: string, how: 'blur' | 'enter' = 'blur') {
  const input = view.get(`${cell(row, col)} input`)
  await input.setValue(text)
  if (how === 'blur') await input.trigger('blur')
  else await input.trigger('keydown', { key: 'Enter', bubbles: true })
  await flush()
}

afterEach(() => {
  vi.restoreAllMocks()
  setLocale('es')
  document.body.innerHTML = ''
})

describe('estructura', () => {
  it('se exporta desde la raíz y desde su entrada', () => {
    expect(Entry).toBe(NebulaEditableLineGrid)
  })

  it('es una rejilla con cabecera, renglones, pie y conteos', () => {
    const { view } = harness()
    const grid = view.get('[role="grid"]')
    expect(grid.attributes('aria-label')).toBe('Renglones')
    expect(grid.attributes('aria-rowcount')).toBe('4')
    expect(grid.attributes('aria-colcount')).toBe('6')
    expect(view.findAll('[role="columnheader"]').map((item) => item.text())).toEqual(['Descripción', 'Tipo', 'Cantidad', 'Precio', 'Subtotal', 'Acciones'])
    expect(view.findAll('.item').map((row) => row.attributes('aria-rowindex'))).toEqual(['2', '3'])
  })

  it('un solo tabulador en la primera celda', () => {
    const { view } = harness()
    expect(view.findAll('[tabindex="0"]')).toHaveLength(1)
    expect(view.get(cell(0, 0)).attributes('tabindex')).toBe('0')
  })

  it('el total suma las columnas marcadas, con formato regional', () => {
    const { view } = harness()
    const foot = view.findAll('.foot [role="gridcell"]').map((item) => item.text().replace(/\s/g, ' '))
    expect(foot[0]).toBe('Total')
    expect(foot[2]).toBe('5')
    expect(foot[4]).toBe('$40.00')
    expect(foot[1]).toBe('')
  })

  it('el subtotal se calcula, no es editable y se actualiza al editar', async () => {
    const { view } = harness()
    expect(view.get(cell(0, 4)).text()).toBe('$10.00')
    expect(view.find(`${cell(0, 4)} input`).exists()).toBe(false)
    expect(view.get(cell(0, 4)).attributes('aria-readonly')).toBe('true')
    await type(view, 0, 2, '4')
    expect(view.get(cell(0, 4)).text()).toBe('$20.00')
    expect(view.findAll('.foot [role="gridcell"]')[4].text()).toBe('$50.00')
  })

  it('con la región alemana formatea importes y cantidades', () => {
    const { view } = harness(initial(), { region: 'test-de-lines' })
    expect(view.get(cell(0, 4)).text().replace(/\s/g, ' ')).toBe('10,00 €')
  })

  it('sin renglones muestra el texto y el botón agregar; sin columnas con total no hay pie', () => {
    const { view } = harness([], { columns: columns.map((column) => ({ ...column, total: false })) })
    expect(view.get('.empty').text()).toBe('No hay renglones')
    expect(view.find('.foot').exists()).toBe(false)
    expect(view.get('[role="grid"]').attributes('aria-rowcount')).toBe('1')
    expect(view.text()).toContain('Agregar renglón')
  })

  it('con renglones el contenedor no es un tabulador y sin renglones sí, para poder desplazarlo', () => {
    expect(harness().view.get('.scroller').attributes('tabindex')).toBeUndefined()
    expect(harness([]).view.get('.scroller').attributes('tabindex')).toBe('0')
  })

  it('una opción de selección sin valor válido anuncia el texto visible del marcador', () => {
    const { view } = harness([{ id: 1, desc: 'x', kind: undefined, qty: 1 }])
    expect(view.get(cell(0, 1)).attributes('aria-label')).toContain('Seleccionar…')
  })

  it('tolera datos que no son un arreglo ni objetos', () => {
    const { view } = harness([null, 'x', 3] as unknown as LineRow[])
    expect(view.findAll('.item')).toHaveLength(3)
    const bad = mount(NebulaEditableLineGrid, { props: { modelValue: undefined as unknown as LineRow[], rowKey: 'id', columns, newRow: () => ({}) } })
    expect(bad.findAll('.item')).toHaveLength(0)
  })

  it('ids repetidos no rompen el pintado', () => {
    const { view } = harness([
      { id: 1, desc: 'a', qty: 1 },
      { id: 1, desc: 'b', qty: 1 },
    ])
    expect(view.findAll('.item')).toHaveLength(2)
  })

  it('cada celda lleva nombre accesible por columna y renglón con valor y error', () => {
    const { view } = harness([{ id: 1, desc: '', kind: 'a', qty: -2, price: 5 }])
    expect(view.get(cell(0, 0)).attributes('aria-label')).toBe('Descripción, renglón 1: . Este campo es obligatorio')
    expect(view.get(cell(0, 1)).attributes('aria-label')).toBe('Tipo, renglón 1: Alfa')
    expect(view.get(cell(0, 2)).attributes('aria-label')).toContain('Debe ser mayor o igual a 0')
    expect(view.get(cell(0, 4)).attributes('aria-label')).toBe('Subtotal, renglón 1: -$10.00')
  })
})

describe('edición con el ratón y el teclado', () => {
  it('en navegación el editor es inerte y no se enfoca con Tab', () => {
    const { view } = harness()
    expect(inertOf(view, 0, 0)).toBe(true)
  })

  it('escribir un número y salir emite update:modelValue sin mutar el original', async () => {
    const original = initial()
    const { view, model } = harness(original)
    await view.get(cell(0, 2)).trigger('click')
    await flush()
    expect(inertOf(view, 0, 2)).toBe(false)
    await type(view, 0, 2, '7')
    expect(model.value[0].qty).toBe(7)
    expect(original[0].qty).toBe(2)
    expect(model.value[1]).toEqual(original[1])
  })

  it('escribir texto actualiza en vivo', async () => {
    const { view, model } = harness()
    await view.get(cell(1, 0)).trigger('click')
    await view.get(`${cell(1, 0)} input`).setValue('Arandelas')
    expect(model.value[1].desc).toBe('Arandelas')
  })

  it('elegir una opción actualiza el valor', async () => {
    const { view, model } = harness()
    await view.get(cell(0, 1)).trigger('click')
    await flush()
    await view.get(`${cell(0, 1)} button[aria-haspopup]`).trigger('click')
    await flush()
    const options = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]'))
    options[1].click()
    await flush()
    expect(model.value[0].kind).toBe('b')
  })

  it('Enter o F2 pasan a edición y enfocan el control', async () => {
    const { view } = harness()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'Enter')
    expect(document.activeElement).toBe(view.get(`${cell(0, 0)} input`).element)
    expect(inertOf(view, 0, 0)).toBe(false)
    await press(view, `${cell(0, 0)} input`, 'Escape')
    await press(view, cell(0, 0), 'F2')
    expect(document.activeElement).toBe(view.get(`${cell(0, 0)} input`).element)
  })

  it('Enter en la celda calculada o en un botón no abre edición', async () => {
    const { view } = harness()
    await press(view, cell(0, 4), 'Enter')
    expect(inertOf(view, 0, 0)).toBe(true)
    await press(view, cell(0, 5), 'Enter')
    expect(view.findAll('.item')).toHaveLength(2)
    await view.get(cell(0, 4)).trigger('click')
    expect(document.activeElement).not.toBe(null)
  })

  it('Enter en edición confirma y baja a la celda inferior en navegación', async () => {
    const { view, model } = harness()
    view.get(cell(0, 2)).element.focus()
    await press(view, cell(0, 2), 'Enter')
    await type(view, 0, 2, '9', 'enter')
    expect(model.value[0].qty).toBe(9)
    expect(document.activeElement).toBe(view.get(cell(1, 2)).element)
    expect(inertOf(view, 0, 2)).toBe(true)
    expect(view.findAll('[tabindex="0"]')).toHaveLength(1)
  })

  it('Enter en el último renglón se queda en la misma celda', async () => {
    const { view } = harness()
    view.get(cell(1, 0)).element.focus()
    await press(view, cell(1, 0), 'Enter')
    await press(view, `${cell(1, 0)} input`, 'Enter')
    expect(document.activeElement).toBe(view.get(cell(1, 0)).element)
  })

  it('Escape revierte el texto, reinicia el editor y devuelve el foco a la celda', async () => {
    const { view, model } = harness()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'Enter')
    await view.get(`${cell(0, 0)} input`).setValue('Cambiado')
    expect(model.value[0].desc).toBe('Cambiado')
    await press(view, `${cell(0, 0)} input`, 'Escape')
    expect(model.value[0].desc).toBe('Tornillos')
    expect((view.get(`${cell(0, 0)} input`).element as HTMLInputElement).value).toBe('Tornillos')
    expect(document.activeElement).toBe(view.get(cell(0, 0)).element)
    expect(inertOf(view, 0, 0)).toBe(true)
  })

  it('Escape descarta un número a medio escribir sin confirmarlo en el blur', async () => {
    const { view, model } = harness()
    view.get(cell(0, 2)).element.focus()
    await press(view, cell(0, 2), 'Enter')
    await view.get(`${cell(0, 2)} input`).setValue('99')
    await press(view, `${cell(0, 2)} input`, 'Escape')
    expect(model.value[0].qty).toBe(2)
    expect((view.get(`${cell(0, 2)} input`).element as HTMLInputElement).value).toBe('2')
  })

  it('Tab en edición confirma y avanza; al final de la fila pasa a la siguiente; en la última celda sale', async () => {
    const { view } = harness()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'Enter')
    await press(view, `${cell(0, 0)} input`, 'Tab')
    expect(document.activeElement).toBe(view.get(cell(0, 1)).element)
    view.get(cell(0, 3)).element.focus()
    await press(view, cell(0, 3), 'Enter')
    await press(view, `${cell(0, 3)} input`, 'Tab')
    expect(document.activeElement).toBe(view.get(cell(0, 4)).element)
    await press(view, cell(0, 4), 'Enter')
    view.get(cell(1, 3)).element.focus()
    await press(view, cell(1, 3), 'Enter')
    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    view.get(`${cell(1, 3)} input`).element.dispatchEvent(event)
    await flush()
    expect(document.activeElement).toBe(view.get(cell(1, 4)).element)
    view.get(cell(1, 0)).element.focus()
    await press(view, cell(1, 0), 'Enter')
    const back = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })
    view.get(`${cell(1, 0)} input`).element.dispatchEvent(back)
    await flush()
    expect(document.activeElement).toBe(view.get(cell(0, 4)).element)
  })

  it('Tab desde la primera celda con Mayús y desde la última sin siguiente deja el comportamiento nativo', async () => {
    const { view } = harness()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'Enter')
    const back = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })
    view.get(`${cell(0, 0)} input`).element.dispatchEvent(back)
    expect(back.defaultPrevented).toBe(false)
  })

  it('Tab en la última celda editable del último renglón no se intercepta', async () => {
    const { view } = harness([{ id: 1, desc: 'a', qty: 1 }], { columns: [columns[0]] })
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'Enter')
    const forward = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    view.get(`${cell(0, 0)} input`).element.dispatchEvent(forward)
    expect(forward.defaultPrevented).toBe(false)
  })

  it('las flechas y Home, End, PageUp y PageDown mueven la celda en navegación', async () => {
    const { view } = harness()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'ArrowDown')
    expect(document.activeElement).toBe(view.get(cell(1, 0)).element)
    await press(view, cell(1, 0), 'ArrowRight')
    expect(document.activeElement).toBe(view.get(cell(1, 1)).element)
    await press(view, cell(1, 1), 'End')
    expect(document.activeElement).toBe(view.get(cell(1, 5)).element)
    await press(view, cell(1, 5), 'Home')
    expect(document.activeElement).toBe(view.get(cell(1, 0)).element)
    await press(view, cell(1, 0), 'Home', { ctrlKey: true })
    expect(document.activeElement).toBe(view.get(cell(0, 0)).element)
    await press(view, cell(0, 0), 'End', { ctrlKey: true })
    expect(document.activeElement).toBe(view.get(cell(1, 5)).element)
    await press(view, cell(1, 5), 'PageUp')
    expect(document.activeElement).toBe(view.get(cell(0, 5)).element)
    await press(view, cell(0, 5), 'PageDown')
    expect(document.activeElement).toBe(view.get(cell(1, 5)).element)
    await press(view, cell(1, 5), 'a')
    expect(document.activeElement).toBe(view.get(cell(1, 5)).element)
  })

  it('las flechas dentro de un control en edición no mueven la celda', async () => {
    const { view } = harness()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'Enter')
    await press(view, `${cell(0, 0)} input`, 'ArrowDown')
    expect(document.activeElement).toBe(view.get(`${cell(0, 0)} input`).element)
  })

  it('al enfocar otra celda mientras se edita, la edición termina', async () => {
    const { view } = harness()
    await view.get(cell(0, 0)).trigger('click')
    await flush()
    expect(inertOf(view, 0, 0)).toBe(false)
    view.get(cell(1, 1)).element.focus()
    await flush()
    expect(inertOf(view, 0, 0)).toBe(true)
    expect(view.get(cell(1, 1)).attributes('tabindex')).toBe('0')
  })

  it('perder el foco hacia fuera termina la edición; hacia una lista abierta no', async () => {
    const { view } = harness()
    view.get(cell(0, 0)).element.focus()
    await press(view, cell(0, 0), 'Enter')
    const input = view.get(`${cell(0, 0)} input`)
    const list = document.createElement('ul')
    list.setAttribute('role', 'listbox')
    const option = document.createElement('li')
    list.append(option)
    document.body.append(list)
    await input.trigger('focusout', { relatedTarget: option })
    expect(inertOf(view, 0, 0)).toBe(false)
    await input.trigger('focusout', { relatedTarget: view.get(cell(1, 0)).element })
    expect(inertOf(view, 0, 0)).toBe(false)
    await input.trigger('focusout', { relatedTarget: null })
    expect(inertOf(view, 0, 0)).toBe(true)
  })

  it('un clic en una celda ya en edición no la reinicia', async () => {
    const { view } = harness()
    await view.get(cell(0, 0)).trigger('click')
    await flush()
    await view.get(`${cell(0, 0)} input`).setValue('Nuevo')
    await view.get(cell(0, 0)).trigger('click')
    expect((view.get(`${cell(0, 0)} input`).element as HTMLInputElement).value).toBe('Nuevo')
  })

  it('un clic en una columna calculada no abre edición', async () => {
    const { view } = harness()
    await view.get(cell(0, 4)).trigger('click')
    await flush()
    expect(view.findAll('.editor').every((editor) => (editor.element as HTMLElement).inert || editor.attributes('inert') !== undefined)).toBe(true)
  })

  it('una columna con editable false no abre edición', async () => {
    const { view } = harness(initial(), { columns: columns.map((column) => (column.key === 'desc' ? { ...column, editable: false } : column)) })
    expect(view.find(`${cell(0, 0)} input`).exists()).toBe(false)
    await view.get(cell(0, 0)).trigger('click')
    await press(view, cell(0, 0), 'Enter')
    expect(document.activeElement).not.toBe(null)
  })
})

describe('validación', () => {
  it('un obligatorio vacío muestra el mensaje y aria-invalid', async () => {
    const { view } = harness([{ id: 1, desc: '', kind: 'a', qty: null, price: 1 }])
    expect(view.get(cell(0, 0)).attributes('aria-invalid')).toBe('true')
    expect(view.get(cell(0, 2)).attributes('aria-invalid')).toBe('true')
    await view.get(cell(0, 0)).trigger('click')
    await flush()
    const input = view.get(`${cell(0, 0)} input`)
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(view.get(cell(0, 0)).text()).toContain('Este campo es obligatorio')
    expect(view.get(cell(0, 2)).text()).toContain('Este campo es obligatorio')
    await input.setValue('Listo')
    expect(view.get(cell(0, 0)).attributes('aria-invalid')).toBeUndefined()
    expect(view.get(cell(0, 0)).text()).not.toContain('obligatorio')
  })

  it('una cantidad negativa se marca y al corregirla desaparece', async () => {
    const { view } = harness()
    await view.get(cell(0, 2)).trigger('click')
    await flush()
    await type(view, 0, 2, '-3')
    expect(view.get(cell(0, 2)).text()).toContain('Debe ser mayor o igual a 0')
    expect(view.get(`${cell(0, 2)} input`).attributes('aria-invalid')).toBe('true')
    await type(view, 0, 2, '3')
    expect(view.get(cell(0, 2)).text()).not.toContain('Debe ser')
  })

  it('una opción que no existe se marca', () => {
    const { view } = harness([{ id: 1, desc: 'x', kind: 'zeta', qty: 1 }])
    expect(view.get(cell(0, 1)).text()).toContain('Elige una opción de la lista')
    expect(view.get(cell(0, 1)).attributes('aria-invalid')).toBe('true')
  })

  it('NaN, nulos y texto en columnas numéricas no rompen el pintado', () => {
    const { view } = harness([
      { id: 1, desc: 'x', qty: NaN, price: 'abc' },
      { id: 2, desc: 'y', qty: Infinity, price: null },
    ])
    expect(view.text()).not.toMatch(/NaN|Infinity/)
  })

  it('texto con marcado en la descripción se escapa', () => {
    const { view } = harness([{ id: 1, desc: '<img src=x onerror=alert(1)>', qty: 1 }])
    expect(view.find('img').exists()).toBe(false)
    expect((view.get(`${cell(0, 0)} input`).element as HTMLInputElement).value).toContain('<img')
  })
})

describe('agregar y quitar renglones', () => {
  it('Agregar usa newRow, emite add-line y enfoca la primera celda del renglón nuevo', async () => {
    const { view, model, log } = harness()
    const add = view.findAll('button').find((button) => button.text().includes('Agregar renglón'))!
    await add.trigger('click')
    await flush()
    expect(model.value).toHaveLength(3)
    expect(model.value[2]).toMatchObject({ desc: '', qty: 1 })
    expect(log).toEqual(['add'])
    expect(document.activeElement).toBe(view.get(cell(2, 0)).element)
    expect(view.get('[role="status"]').text()).toBe('Renglón 2 agregado')
  })

  it('Quitar emite remove-line, no muta y mueve el foco al siguiente renglón', async () => {
    const original = initial()
    const { view, model, log } = harness(original)
    expect(view.get(cell(0, 5)).attributes('aria-label')).toBe('Quitar el renglón 1')
    await view.get(cell(0, 5)).trigger('click')
    await flush()
    expect(log).toEqual(['remove:1:0'])
    expect(model.value.map((row) => row.id)).toEqual([2])
    expect(original).toHaveLength(2)
    expect(document.activeElement).toBe(view.get(cell(0, 5)).element)
    expect(view.get('[role="status"]').text()).toBe('Renglón 1 quitado')
  })

  it('quitar el último renglón enfoca el anterior', async () => {
    const { view, model } = harness()
    await view.get(cell(1, 5)).trigger('click')
    await flush()
    expect(model.value.map((row) => row.id)).toEqual([1])
    expect(document.activeElement).toBe(view.get(cell(0, 5)).element)
  })

  it('quitar el único renglón enfoca Agregar', async () => {
    const { view } = harness([{ id: 1, desc: 'a', qty: 1 }])
    await view.get(cell(0, 5)).trigger('click')
    await flush()
    const add = view.findAll('button').find((button) => button.text().includes('Agregar renglón'))!
    expect(document.activeElement).toBe(add.element)
    expect(view.find('.empty').exists()).toBe(true)
  })

  it('con la posición al final de la lista y quitar renglones, la posición se acota', async () => {
    const { view } = harness()
    await press(view, cell(0, 0), 'End', { ctrlKey: true })
    await view.get(cell(1, 5)).trigger('click')
    await flush()
    expect(view.findAll('[tabindex="0"]')).toHaveLength(1)
  })
})

describe('textos', () => {
  it('cambia de idioma', () => {
    setLocale('en')
    const { view } = harness([{ id: 1, desc: '', qty: 1 }])
    expect(view.get('[role="grid"]').attributes('aria-label')).toBe('Lines')
    expect(view.text()).toContain('Add line')
    expect(view.text()).toContain('This field is required')
    expect(view.get(cell(0, 5)).attributes('aria-label')).toBe('Remove line 1')
  })

  it('ariaLabel sustituye el nombre', () => {
    const { view } = harness(initial(), { ariaLabel: 'Líneas de factura' })
    expect(view.get('[role="grid"]').attributes('aria-label')).toBe('Líneas de factura')
  })

  it('expone la validez global con update:valid', async () => {
    const seen: boolean[] = []
    const { view, model } = harness(
      [
        { id: 1, desc: 'Tornillos', qty: 2, price: 5 },
        { id: 2, desc: '', qty: 3 },
      ],
      { 'onUpdate:valid': (value: boolean) => seen.push(value) },
    )
    await nextTick()
    expect(seen).toEqual([false])
    model.value = [{ id: 1, desc: 'Tornillos', qty: 2, price: 5 }]
    await nextTick()
    expect(seen).toEqual([false, true])
    model.value = [{ id: 1, desc: 'Tornillos', qty: -1 }]
    await nextTick()
    expect(seen).toEqual([false, true, false])
    view.unmount()
  })

  it('sin renglones la validez global es verdadera', async () => {
    const seen: boolean[] = []
    const { view } = harness([], { 'onUpdate:valid': (value: boolean) => seen.push(value) })
    await nextTick()
    expect(seen).toEqual([true])
    view.unmount()
  })
})

describe('NebulaEditableLineGrid tope y números enormes', () => {
  const many = (count: number): LineRow[] => Array.from({ length: count }, (_, index) => ({ id: index + 1, desc: `R${index}`, qty: 1 }))

  it('por encima de maxRows no renderiza de más, avisa y emite too-many-rows', async () => {
    const errors: string[] = []
    const { view, model } = harness(many(30), { maxRows: 10, onError: (reason: string) => errors.push(reason) })
    await flush()
    expect(view.findAll('.item')).toHaveLength(10)
    expect(view.get('.limit').text()).toContain('10')
    expect(errors).toEqual(['too-many-rows'])
    expect(model.value).toHaveLength(30)
  })

  it('la edición bajo el tope conserva los renglones no mostrados', async () => {
    const { view, model } = harness(many(30), { maxRows: 10 })
    await type(view, 0, 0, 'Nuevo')
    expect(model.value).toHaveLength(30)
    expect(model.value[0].desc).toBe('Nuevo')
  })

  it('al llegar al tope el botón de agregar se deshabilita', async () => {
    const { view } = harness(many(10), { maxRows: 10 })
    await flush()
    expect(view.get('.bar button').attributes('disabled')).toBeDefined()
  })

  it('agregar un renglón funciona con muchos renglones dentro del tope', async () => {
    const { view, model, log } = harness(many(40))
    await view.get('.bar button').trigger('click')
    await flush()
    expect(model.value).toHaveLength(41)
    expect(log).toEqual(['add'])
  })

  it('un total de 1e308 no se pinta con cientos de dígitos', async () => {
    const { view } = harness([{ id: 1, desc: 'a', qty: 1e308 }])
    await flush()
    expect(view.get('.foot').text().length).toBeLessThan(40)
  })

  it('un total desbordado muestra —', async () => {
    const { view } = harness([
      { id: 1, desc: 'a', qty: 1e308 },
      { id: 2, desc: 'b', qty: 1e308 },
    ])
    await flush()
    expect(view.get('.foot').text()).toContain('—')
  })
})
