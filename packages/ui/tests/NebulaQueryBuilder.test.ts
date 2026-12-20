import { mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { NebulaButton, NebulaDatePicker, NebulaNumberInput, NebulaQueryBuilder, NebulaField, NebulaSegmented, NebulaSelect, registerRegion } from '../src'
import type { QueryCondition, QueryField, QueryGroup } from '../src'
import { setLocale } from '../src/utils/i18n'
import { en } from '../src/utils/i18n/en'
import { es } from '../src/utils/i18n/es'
import { describeQuery, fieldOf, freshId, isGroup } from '../src/utils/queryTree'

registerRegion({ id: 'test-de-query', locale: 'de-DE', currency: 'EUR', firstDayOfWeek: 1 })

const fields: QueryField[] = [
  { key: 'client', label: 'Cliente', type: 'text' },
  { key: 'amount', label: 'Monto', type: 'number' },
  { key: 'state', label: 'Estado', type: 'enum', options: [{ value: 'on', label: 'Activo' }] },
  { key: 'date', label: 'Fecha', type: 'date' },
]
const condition = (id: string, field: string, operator: string, value: QueryCondition['value'] = null): QueryCondition => ({ id, field, operator, value })
const group = (id: string, ...children: QueryGroup['children']): QueryGroup => ({ id, combinator: 'and', children })
const single = (field: string, operator: string, value: QueryCondition['value'] = null) => group('g0', condition('c1', field, operator, value))

let observers: ((entries: { contentRect: { width: number } }[]) => void)[] = []
let disconnected = 0
const realObserver = globalThis.ResizeObserver
const realMatchMedia = window.matchMedia

function mobile(matches: boolean) {
  window.matchMedia = ((media: string) => ({ media, matches, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia
}
async function resize(width: number) {
  observers.forEach((callback) => callback([{ contentRect: { width } }]))
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
  await nextTick()
}

const views: VueWrapper[] = []
function builder(query: QueryGroup = group('g0'), extra: Record<string, unknown> = {}) {
  const wrapper = mount(NebulaQueryBuilder, {
    attachTo: document.body,
    props: { modelValue: query, fields, ...extra, 'onUpdate:modelValue': (next: QueryGroup) => void wrapper.setProps({ modelValue: next }) },
  })
  views.push(wrapper)
  return wrapper
}
type View = ReturnType<typeof builder>
const last = (wrapper: View) => wrapper.emitted<[QueryGroup]>('update:modelValue')!.at(-1)![0]
const selects = (wrapper: View, kind: string) => wrapper.findAllComponents(NebulaSelect).filter((item) => item.classes().includes(kind))
const operators = (wrapper: View) =>
  selects(wrapper, 'operator')[0]
    .props('options')
    .map((option) => option.value)
const panel = () => document.body.querySelector<HTMLElement>('.modal-panel')
const inPanel = async (selector: string) => {
  panel()!.querySelector<HTMLElement>(selector)!.click()
  await nextTick()
}
const key = async (name: string, target: Element = document.activeElement!) => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }))
  await nextTick()
}

beforeEach(() => {
  observers = []
  disconnected = 0
  globalThis.ResizeObserver = class {
    constructor(callback: (typeof observers)[number]) {
      observers.push(callback)
    }
    observe() {}
    unobserve() {}
    disconnect() {
      disconnected += 1
    }
  } as unknown as typeof ResizeObserver
  mobile(false)
})
afterEach(() => {
  views.splice(0).forEach((view) => view.unmount())
  globalThis.ResizeObserver = realObserver
  window.matchMedia = realMatchMedia
  setLocale('es')
  document.body.innerHTML = ''
})

describe('queryTree', () => {
  it('genera ids que no chocan con los recibidos en ningun nivel', () => {
    const tree = group('g1', group('g2', condition('c1', 'client', 'eq')), condition('c2', 'client', 'eq'))
    expect(freshId(tree, 'c')).toBe('c3')
    expect(freshId(tree, 'g')).toBe('g3')
    expect(freshId(group('root'), 'c')).toBe('c1')
  })

  it('distingue grupos y trata un campo desconocido como texto', () => {
    expect(isGroup(group('g'))).toBe(true)
    expect(isGroup(condition('c', 'client', 'eq'))).toBe(false)
    expect(fieldOf(fields, 'amount').label).toBe('Monto')
    expect(fieldOf(fields, 'zz')).toEqual({ key: 'zz', label: 'zz', type: 'text' })
  })

  it('describe grupos anidados, vacios y valores vacios', () => {
    const words = { combinator: (value: string) => value, operator: (value: string) => value, value: String, emptyValue: '-', emptyGroup: 'nada' }
    const text = (tree: QueryGroup) => describeQuery(tree, fields, { ...words, value: (_, value) => String(value) })
    const inner: QueryGroup = { id: 'g1', combinator: 'or', children: [condition('c2', 'amount', 'gte', 0), condition('c3', 'client', 'eq', '')] }
    expect(text(group('g0', condition('c1', 'client', 'eq', 'X'), inner, group('g2')))).toBe('Cliente eq X and (Monto gte 0 or Cliente eq -) and (nada)')
    expect(text(group('g0'))).toBe('nada')
  })
})

describe('NebulaQueryBuilder en linea', () => {
  it('un grupo vacio ofrece agregar y no permite quitar la raiz', () => {
    const wrapper = builder()
    expect(wrapper.findAll('.group')).toHaveLength(1)
    expect(wrapper.find('button.add-condition').text()).toBe('Agregar condición')
    expect(wrapper.find('button.remove-group').exists()).toBe(false)
    expect(wrapper.find('.summary').exists()).toBe(false)
  })

  it('sin campos no se puede agregar condiciones', () => {
    expect(builder(group('g0'), { fields: [] }).find('button.add-condition').attributes('disabled')).toBeDefined()
  })

  it('agrega una condicion con el primer campo y su primer operador sin mutar la entrada', async () => {
    const original = group('g0')
    const wrapper = builder(original)
    await wrapper.find('button.add-condition').trigger('click')
    expect(last(wrapper).children).toEqual([condition('c1', 'client', 'contains')])
    expect(original.children).toEqual([])
    await wrapper.find('button.add-condition').trigger('click')
    expect(last(wrapper).children.map((node) => node.id)).toEqual(['c1', 'c2'])
  })

  it.each([
    ['client', ['contains', 'eq', 'neq'], NebulaField],
    ['amount', ['eq', 'neq', 'gte', 'lte'], NebulaNumberInput],
    ['state', ['eq', 'neq'], NebulaSelect],
    ['date', ['eq', 'before', 'after'], NebulaDatePicker],
  ])('el campo %s ofrece sus operadores y su control de valor', (field, expected, control) => {
    const wrapper = builder(single(field as string, (expected as string[])[0]))
    expect(operators(wrapper)).toEqual(expected)
    expect(
      wrapper
        .find('.value')
        .findComponent(control as typeof NebulaField)
        .exists(),
    ).toBe(true)
  })

  it('cambiar de campo reinicia operador y valor; repetir el mismo no emite', async () => {
    const wrapper = builder(single('amount', 'gte', 5))
    selects(wrapper, 'subject')[0].vm.$emit('update:modelValue', 'amount')
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    selects(wrapper, 'subject')[0].vm.$emit('update:modelValue', 'state')
    await nextTick()
    expect(last(wrapper).children[0]).toEqual(condition('c1', 'state', 'eq'))
  })

  it('cada control escribe su valor con el tipo correcto', async () => {
    const value = async (field: string, control: typeof NebulaField, typed: unknown) => {
      const wrapper = builder(single(field, 'eq'))
      wrapper.find('.value').findComponent(control).vm.$emit('update:modelValue', typed)
      await nextTick()
      return (last(wrapper).children[0] as QueryCondition).value
    }
    expect(await value('client', NebulaField, 'Norte')).toBe('Norte')
    expect(await value('amount', NebulaNumberInput as unknown as typeof NebulaField, 1234.5)).toBe(1234.5)
    expect(await value('state', NebulaSelect as unknown as typeof NebulaField, 'on')).toBe('on')
    expect(await value('date', NebulaDatePicker as unknown as typeof NebulaField, '2026-11-01')).toBe('2026-11-01')
    expect(await value('date', NebulaDatePicker as unknown as typeof NebulaField, '')).toBeNull()
  })

  it('cambia el operador y el combinador', async () => {
    const wrapper = builder(single('client', 'contains', 'a'))
    selects(wrapper, 'operator')[0].vm.$emit('update:modelValue', 'neq')
    await nextTick()
    expect(last(wrapper).children[0]).toEqual(condition('c1', 'client', 'neq', 'a'))
    wrapper.findComponent(NebulaSegmented).vm.$emit('update:modelValue', 'or')
    await nextTick()
    expect(last(wrapper).combinator).toBe('or')
    expect(wrapper.find('.group').attributes('aria-label')).toBe('Grupo 1, Cualquiera (O)')
  })

  it('construye A Y (B O C) y numera la jerarquia', async () => {
    const wrapper = builder()
    await wrapper.find('button.add-condition').trigger('click')
    await wrapper.find('button.add-group').trigger('click')
    const inner = () => wrapper.findAll('.group')[1]
    await inner().findAll('[role=radio]')[1].trigger('click')
    await inner().find('button.add-condition').trigger('click')
    await inner().find('button.add-condition').trigger('click')
    expect(last(wrapper)).toEqual(
      group('g0', condition('c1', 'client', 'contains'), {
        id: 'g1',
        combinator: 'or',
        children: [condition('c2', 'client', 'contains'), condition('c3', 'client', 'contains')],
      }),
    )
    expect(inner().attributes('aria-label')).toBe('Grupo 1.2, Cualquiera (O)')
    expect(wrapper.find('[aria-label="Quitar condición 1.2.1"]').exists()).toBe(true)
  })

  it('respeta la profundidad maxima, 4 por defecto', () => {
    const deep = group('g0', group('g1', group('g2', group('g3'))))
    const disabled = (wrapper: View) => wrapper.findAll('button.add-group').map((button) => button.attributes('disabled') !== undefined)
    expect(disabled(builder(deep))).toEqual([true, false, false, false])
    expect(disabled(builder(group('g0'), { maxDepth: 1 }))).toEqual([true])
  })

  it('al quitar deja el foco en la siguiente condicion o en agregar', async () => {
    const wrapper = builder(group('g0', condition('c1', 'client', 'eq'), condition('c2', 'client', 'eq')))
    await wrapper.find('[aria-label="Quitar condición 1.1"]').trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(wrapper.find('.subject button').element)
    await wrapper.find('[aria-label="Quitar condición 1.1"]').trigger('click')
    await nextTick()
    expect(document.activeElement).toBe(wrapper.find('button.add-condition').element)
  })

  it('quita un grupo anidado', async () => {
    const wrapper = builder(group('g0', group('g1', condition('c1', 'client', 'eq'))))
    await wrapper.find('[aria-label="Quitar grupo 1.1"]').trigger('click')
    expect(last(wrapper).children).toEqual([])
  })

  it('funciona sin que la aplicacion escuche el modelo', async () => {
    const wrapper = mount(NebulaQueryBuilder, { props: { modelValue: group('g0'), fields } })
    views.push(wrapper)
    await wrapper.find('button.add-condition').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })
})

describe('NebulaQueryBuilder en panel', () => {
  it('a 479 px resume y ofrece editar; a 480 px queda en linea', async () => {
    const wrapper = builder()
    await resize(480)
    expect(wrapper.find('.summary').exists()).toBe(false)
    await resize(479)
    expect(wrapper.find('.summary .text').text()).toBe('Sin condiciones')
    expect(wrapper.find('.group').exists()).toBe(false)
    expect(panel()).toBeNull()
  })

  it('abre una ventana emergente en contenedor angosto y pantalla completa en movil', async () => {
    const narrow = builder()
    await resize(400)
    await narrow.find('button.edit').trigger('click')
    expect(panel()!.closest('.panel-layer')!.classList.contains('popup')).toBe(true)
    expect(panel()!.getAttribute('role')).toBe('dialog')
    expect(panel()!.getAttribute('aria-modal')).toBe('true')
    expect(document.activeElement).toBe(panel())
    await inPanel('button.cancel')

    mobile(true)
    const small = builder()
    await resize(400)
    await small.find('button.edit').trigger('click')
    expect(panel()!.closest('.panel-layer')!.classList.contains('full')).toBe(true)
  })

  it('edita un borrador: Cancelar no emite y Aplicar emite una vez, incluso con valor vacio', async () => {
    const wrapper = builder()
    await resize(400)
    await wrapper.find('button.edit').trigger('click')
    await inPanel('button.add-condition')
    await inPanel('button.add-condition')
    expect(panel()!.querySelectorAll('.condition')).toHaveLength(2)
    await inPanel('button.cancel')
    expect(panel()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()

    await wrapper.find('button.edit').trigger('click')
    expect(panel()!.querySelectorAll('.condition')).toHaveLength(0)
    await inPanel('button.add-condition')
    await inPanel('button.apply')
    expect(panel()).toBeNull()
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect(wrapper.find('.summary .text').text()).toBe('Cliente contiene (sin valor)')
  })

  it('Escape cierra y devuelve el foco, salvo si un control ya lo consumio', async () => {
    const wrapper = builder()
    await resize(400)
    const edit = wrapper.find<HTMLButtonElement>('button.edit').element
    edit.focus()
    await wrapper.find('button.edit').trigger('click')
    const consumed = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    consumed.preventDefault()
    document.dispatchEvent(consumed)
    await nextTick()
    expect(panel()).not.toBeNull()
    await key('Escape')
    expect(panel()).toBeNull()
    expect(document.activeElement).toBe(edit)
  })

  it('el panel sigue abierto como ventana si el contenedor se ensancha', async () => {
    const wrapper = builder()
    await resize(400)
    await wrapper.find('button.edit').trigger('click')
    await resize(900)
    expect(panel()!.closest('.panel-layer')!.classList.contains('popup')).toBe(true)
    expect(wrapper.find('.summary').exists()).toBe(true)
    await inPanel('button.cancel')
    expect(wrapper.find('.summary').exists()).toBe(false)
  })

  it('deja de observar el contenedor al desmontarse', () => {
    builder()
    views.pop()!.unmount()
    expect(disconnected).toBe(1)
  })

  it('el resumen respeta region, opciones y fechas sin cambiar el valor', async () => {
    const query = group(
      'g0',
      condition('c1', 'amount', 'gte', 1234.5),
      condition('c2', 'state', 'eq', 'on'),
      condition('c3', 'state', 'neq', 'off'),
      condition('c4', 'date', 'before', '2026-11-01'),
      condition('c5', 'date', 'eq', 'manana'),
    )
    const wrapper = builder(query, { region: 'test-de-query' })
    await resize(400)
    expect(wrapper.find('.summary .text').text()).toBe(
      'Monto es mayor o igual que 1.234,5 y Estado es igual a Activo y Estado es distinto de off y Fecha es anterior a 1 de noviembre de 2026 y Fecha es igual a manana',
    )
    expect((query.children[0] as QueryCondition).value).toBe(1234.5)
  })

  it('pasa la region a los controles de numero y fecha', () => {
    const wrapper = builder(group('g0', condition('c1', 'amount', 'eq'), condition('c2', 'date', 'eq')), { region: 'us' })
    expect(wrapper.findComponent(NebulaNumberInput).props('region')).toBe('us')
    expect(wrapper.findComponent(NebulaDatePicker).props('region')).toBe('us')
  })
})

describe('NebulaQueryBuilder textos', () => {
  const own = (dictionary: Record<string, string>) => Object.fromEntries(Object.entries(dictionary).filter(([name]) => name.startsWith('nebula.querybuilder.')))

  it('define el diccionario en español e ingles', () => {
    expect(Object.values(own(es))).toEqual([
      'Constructor de consultas',
      'Editar consulta',
      'Aplicar',
      'Agregar condición',
      'Agregar grupo',
      'Quitar condición {n}',
      'Quitar grupo {n}',
      'Grupo {n}, {combinator}',
      'Combinar el grupo {n}',
      'Condición {n}',
      'Todas (Y)',
      'Cualquiera (O)',
      'y',
      'o',
      'Campo',
      'Operador',
      'Valor',
      '(sin valor)',
      'Sin condiciones',
      'contiene',
      'es igual a',
      'es distinto de',
      'es mayor o igual que',
      'es menor o igual que',
      'es anterior a',
      'es posterior a',
    ])
    expect(Object.values(own(en))).toEqual([
      'Query builder',
      'Edit query',
      'Apply',
      'Add condition',
      'Add group',
      'Remove condition {n}',
      'Remove group {n}',
      'Group {n}, {combinator}',
      'Combine group {n}',
      'Condition {n}',
      'All (AND)',
      'Any (OR)',
      'and',
      'or',
      'Field',
      'Operator',
      'Value',
      '(no value)',
      'No conditions',
      'contains',
      'equals',
      'does not equal',
      'is greater than or equal to',
      'is less than or equal to',
      'is before',
      'is after',
    ])
    expect(Object.keys(own(en))).toEqual(Object.keys(own(es)))
  })

  it('se muestra en ingles con el idioma activo', () => {
    setLocale('en')
    const wrapper = builder(single('client', 'contains'))
    expect(wrapper.attributes('aria-label')).toBe('Query builder')
    expect(wrapper.findAllComponents(NebulaButton).map((button) => button.text() || button.attributes('aria-label'))).toEqual([
      'Remove condition 1.1',
      'Add condition',
      'Add group',
    ])
  })
})

describe('NebulaQueryBuilder: regresiones', () => {
  it('ensanchar con el panel abierto y cancelar deja el foco en el editor', async () => {
    mobile(false)
    const wrapper = builder(single('client', 'eq', 'Norte'))
    await resize(400)
    wrapper.find<HTMLButtonElement>('button.edit').element.focus()
    await wrapper.find('button.edit').trigger('click')
    await resize(800)
    await inPanel('button.cancel')
    await nextTick()
    expect(panel()).toBeNull()
    expect(wrapper.element.contains(document.activeElement)).toBe(true)
    expect(document.activeElement).not.toBe(document.body)
  })

  it('la capa del panel sale de la pila de modales', async () => {
    mobile(true)
    const layers = () => [...document.body.querySelectorAll<HTMLElement>('.panel-layer')].map((layer) => layer.getAttribute('style'))
    for (const wrapper of [builder(), builder()]) await wrapper.find('button.edit').trigger('click')
    expect(layers()).toEqual([expect.stringContaining('var(--z-layer-base) + 1)'), expect.stringContaining('var(--z-layer-base) + 11)')])
  })
})
