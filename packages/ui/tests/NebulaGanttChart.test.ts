import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaGanttChart from '../src/components/NebulaGanttChart.vue'
import NebulaSelect from '../src/components/NebulaSelect.vue'
import NebulaSegmented from '../src/components/NebulaSegmented.vue'
import * as lazy from '../src/utils/lazy/gantt'
import { setLocale } from '../src/utils/i18n'
import { setRegion } from '../src/utils/region'
import type { GanttEngineConstructor, GanttTask } from '../src/utils/ganttTypes'
import { FakeGantt } from './support/fakeGantt'

enableAutoUnmount(afterEach)

const plan = (): GanttTask[] => [
  { id: 'a', name: 'Análisis', start: '2026-12-01', end: '2026-12-04', progress: 100 },
  { id: 'b', name: 'Diseño', start: '2026-12-05', end: '2026-12-10', progress: 60, dependencies: ['a'] },
  { id: 'c', name: 'Pruebas', start: '2026-12-11', end: '2026-12-12' },
]

async function show(props: Record<string, unknown> = {}) {
  const view = mount(NebulaGanttChart, { props: { tasks: plan(), ...props }, attachTo: document.body })
  await flushPromises()
  return view
}
const engine = () => FakeGantt.instances[FakeGantt.instances.length - 1]
const bars = (view: VueWrapper) => view.findAll('.bar-wrapper')
const key = (view: VueWrapper, name: string, init: KeyboardEventInit = {}, index = 0) =>
  bars(view)[index].trigger('keydown', { key: name, bubbles: true, ...init })
const last = (view: VueWrapper, event: string) => view.emitted(event)?.at(-1)
const live = (view: VueWrapper) => view.get('[aria-live]').text()
const pointer = (type: string, init: PointerEventInit = {}) => new PointerEvent(type, { bubbles: true, ...init })

beforeEach(() => {
  FakeGantt.reset()
  vi.spyOn(lazy.ganttLoader, 'load').mockResolvedValue(FakeGantt as unknown as GanttEngineConstructor)
  setLocale('es')
  setRegion('mx')
})
afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.removeAttribute('data-density')
  document.body.replaceChildren()
})

describe('carga diferida', () => {
  it('no llama a la biblioteca hasta montar y la crea una sola vez', async () => {
    expect(lazy.ganttLoader.load).not.toHaveBeenCalled()
    const view = await show()
    expect(lazy.ganttLoader.load).toHaveBeenCalledTimes(1)
    expect(FakeGantt.instances).toHaveLength(1)
    expect(view.get('.gantt').attributes('data-state')).toBe('ready')
  })

  it('muestra un esqueleto mientras carga', async () => {
    let release!: (value: GanttEngineConstructor) => void
    vi.spyOn(lazy.ganttLoader, 'load').mockReturnValue(new Promise((resolve) => (release = resolve)))
    const view = mount(NebulaGanttChart, { props: { tasks: plan() }, attachTo: document.body })
    await flushPromises()
    expect(view.get('.state').attributes('role')).toBe('status')
    expect(view.get('.state').attributes('aria-label')).toBe('Cargando diagrama')
    expect(view.findAll('.sk')).toHaveLength(3)
    release(FakeGantt as unknown as GanttEngineConstructor)
    await flushPromises()
    expect(view.find('.state').exists()).toBe(false)
  })

  it('un rechazo del import muestra una alerta y emite error', async () => {
    vi.spyOn(lazy.ganttLoader, 'load').mockRejectedValue(new Error('sin red'))
    const view = await show()
    expect(view.get('[role="alert"]').text()).toBe('No se pudo cargar el diagrama de Gantt')
    expect(last(view, 'error')).toEqual(['load-failed'])
    expect(view.get('.gantt').attributes('data-state')).toBe('error')
  })

  it('si se desmonta durante la carga no crea la instancia ni emite', async () => {
    let release!: (value: GanttEngineConstructor) => void
    vi.spyOn(lazy.ganttLoader, 'load').mockReturnValue(new Promise((resolve) => (release = resolve)))
    const view = mount(NebulaGanttChart, { props: { tasks: plan() }, attachTo: document.body })
    view.unmount()
    release(FakeGantt as unknown as GanttEngineConstructor)
    await flushPromises()
    expect(FakeGantt.instances).toHaveLength(0)
  })

  it('un fallo tras desmontar no emite error', async () => {
    let fail!: (reason: unknown) => void
    vi.spyOn(lazy.ganttLoader, 'load').mockReturnValue(new Promise((_resolve, reject) => (fail = reject)))
    const view = mount(NebulaGanttChart, { props: { tasks: plan() }, attachTo: document.body })
    view.unmount()
    fail(new Error('x'))
    await flushPromises()
    expect(view.emitted('error')).toBeUndefined()
  })
})

describe('datos y biblioteca', () => {
  it('pasa tareas con claves internas y opciones propias', async () => {
    await show()
    const { tasks, options } = engine()
    expect(tasks.map((task) => task.id)).toEqual(['t0', 't1', 't2'])
    expect(tasks[1].dependencies).toEqual(['t0'])
    expect(options).toMatchObject({
      popup: false,
      today_button: false,
      view_mode_select: false,
      infinite_padding: false,
      readonly_progress: true,
      move_dependencies: false,
      readonly: false,
      view_mode: 'Week',
      language: 'es',
    })
    expect(options.view_modes?.[0].name).toBe('Week')
    expect(options.bar_height).toBeGreaterThanOrEqual(24)
  })

  it('escapa los nombres, no muta la prop y devuelve el id original', async () => {
    const tasks = Object.freeze([
      Object.freeze({ id: 'con espacio', name: '<img src=x onerror=1>', start: '2026-12-01', end: '2026-12-02' }),
    ]) as unknown as GanttTask[]
    const view = await show({ tasks })
    expect(engine().tasks[0].name).not.toContain('<')
    await key(view, 'ArrowRight')
    expect(last(view, 'task-change')).toEqual([{ id: 'con espacio', start: '2026-12-02', end: '2026-12-03' }])
    expect(tasks[0].name).toBe('<img src=x onerror=1>')
  })

  it('reporta cada problema de los datos', async () => {
    const view = await show({
      tasks: [
        { id: 'a', name: 'A', start: '2026-12-01', end: '2026-12-02', dependencies: ['zzz', 'b'] },
        { id: 'b', name: 'B', start: '2026-12-01', end: '2026-12-02', dependencies: ['a'] },
        { id: 'c', name: 'C', start: '2026-12-09', end: '2026-12-01' },
      ],
    })
    expect(
      view
        .emitted('error')
        ?.map((entry) => entry[0])
        .sort(),
    ).toEqual(['dependency-cycle', 'invalid-task', 'unknown-dependency'])
    expect(engine().tasks).toHaveLength(2)
  })

  it('con datos vacíos muestra un mensaje y no falla', async () => {
    const view = await show({ tasks: [] })
    expect(view.get('.empty').text()).toBe('No hay tareas para mostrar')
    expect(view.get('.board').exists()).toBe(true)
  })

  it('al vaciar las tareas no quedan cabeceras del cuadro anterior y al volver se reconstruye', async () => {
    const view = await show()
    expect(view.find('.gantt-container').exists()).toBe(true)
    await view.setProps({ tasks: [] })
    expect(view.find('.gantt-container').exists()).toBe(false)
    expect(view.get('.empty').exists()).toBe(true)
    await view.setProps({ tasks: plan() })
    expect(FakeGantt.instances).toHaveLength(2)
    expect(view.findAll('.gantt-container')).toHaveLength(1)
    expect(view.find('.empty').exists()).toBe(false)
  })

  it('con las tareas vacias desde el inicio no crea el motor', async () => {
    await show({ tasks: [] })
    expect(FakeGantt.instances).toHaveLength(0)
  })

  it('tolera una prop de tareas que no es un arreglo', async () => {
    const view = await show({ tasks: null })
    expect(view.find('.empty').exists()).toBe(true)
  })

  it('repinta con refresh cuando cambian las tareas y conserva el foco', async () => {
    const view = await show()
    const first = bars(view)[1].element as unknown as HTMLElement
    first.focus()
    await view.setProps({ tasks: plan().map((task) => (task.id === 'b' ? { ...task, start: '2026-12-06' } : task)) })
    expect(engine().calls).toContain('refresh')
    expect(document.activeElement).toBe(bars(view)[1].element)
  })

  it('al quitar la tarea elegida cierra el panel', async () => {
    const view = await show()
    await bars(view)[0].trigger('keydown', { key: 'Enter' })
    expect(view.find('.panel').exists()).toBe(true)
    await view.setProps({ tasks: plan().slice(1) })
    expect(view.find('.panel').exists()).toBe(false)
  })

  it('cambiar de vista llama a change_view_mode y un valor inválido usa semana', async () => {
    const view = await show()
    await view.setProps({ viewMode: 'month' })
    expect(engine().calls).toContain('mode:Month')
    await view.setProps({ viewMode: 'nada' })
    expect(engine().calls).toContain('mode:Week')
  })

  it('el selector de escala emite update:viewMode', async () => {
    const view = await show()
    await view.getComponent(NebulaSegmented).vm.$emit('update:modelValue', 'day')
    expect(last(view, 'update:viewMode')).toEqual(['day'])
    await view.getComponent(NebulaSegmented).vm.$emit('update:modelValue', 'day')
    expect(view.emitted('update:viewMode')).toHaveLength(1)
  })

  it('sin v-model la escala cambia con estado local y el padre posterior manda', async () => {
    const view = await show()
    await view.getComponent(NebulaSegmented).vm.$emit('update:modelValue', 'day')
    expect(engine().calls).toContain('mode:Day')
    expect(view.getComponent(NebulaSegmented).props('modelValue')).toBe('day')
    await view.getComponent(NebulaSegmented).vm.$emit('update:modelValue', 'week')
    expect(engine().calls).toContain('mode:Week')
    expect(view.emitted('update:viewMode')).toHaveLength(2)
    await view.setProps({ viewMode: 'month' })
    expect(view.getComponent(NebulaSegmented).props('modelValue')).toBe('month')
  })

  it('reconfigura al cambiar solo lectura, región, idioma y densidad', async () => {
    const view = await show()
    const before = () => engine().calls.filter((call) => call === 'update_options').length
    await view.setProps({ readonly: true })
    expect(before()).toBe(1)
    expect(engine().options.readonly).toBe(true)
    await view.setProps({ region: 'us' })
    expect(before()).toBe(2)
    setLocale('en')
    await flushPromises()
    expect(before()).toBe(3)
    expect(engine().options.language).toBe('en')
    document.documentElement.dataset.density = 'compact'
    await flushPromises()
    expect(before()).toBe(4)
  })

  it('el cambio de densidad antes de crear la instancia no hace nada', async () => {
    let release!: (value: GanttEngineConstructor) => void
    vi.spyOn(lazy.ganttLoader, 'load').mockReturnValue(new Promise((resolve) => (release = resolve)))
    mount(NebulaGanttChart, { props: { tasks: plan() }, attachTo: document.body })
    document.documentElement.dataset.density = 'compact'
    await flushPromises()
    release(FakeGantt as unknown as GanttEngineConstructor)
    await flushPromises()
    expect(engine().calls).toEqual(['new'])
  })
})

describe('accesibilidad y presentación', () => {
  it('cada barra es un botón con nombre, fechas, avance y dependencias', async () => {
    const view = await show()
    expect(bars(view)[1].attributes('role')).toBe('button')
    expect(bars(view)[1].attributes('aria-label')).toBe('Diseño, del 5 dic 2026 al 10 dic 2026, avance 60%, depende de Análisis')
    expect(bars(view)[2].attributes('aria-label')).not.toContain('depende')
    expect(view.get('[role="region"]').attributes('aria-label')).toBe('Diagrama de Gantt')
  })

  it('usa la etiqueta propia y el texto en inglés con región us', async () => {
    setLocale('en')
    const view = await show({ region: 'us', label: 'Plan' })
    expect(view.get('[role="region"]').attributes('aria-label')).toBe('Plan')
    expect(bars(view)[1].attributes('aria-label')).toMatch(/^Diseño, from Dec 5, 2026 to Dec 10, 2026, 60% complete, depends on Análisis$/)
    expect(view.get('[role="radiogroup"]').attributes('aria-label')).toBe('Time scale')
  })

  it('una sola barra está en la secuencia de tabulación y sigue al foco', async () => {
    const view = await show()
    expect(bars(view).map((bar) => bar.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    await bars(view)[2].trigger('focusin')
    expect(bars(view).map((bar) => bar.attributes('tabindex'))).toEqual(['-1', '-1', '0'])
  })

  it('un foco fuera de una barra no cambia nada', async () => {
    const view = await show()
    await view.get('.board').trigger('focusin')
    expect(bars(view)[0].attributes('tabindex')).toBe('0')
  })

  it('no deja animaciones SMIL', async () => {
    const view = await show()
    expect(view.element.querySelectorAll('animate')).toHaveLength(0)
  })

  it('las cifras del resumen usan números tabulares', async () => {
    const view = await show()
    await bars(view)[0].trigger('keydown', { key: ' ' })
    expect(view.get('.summary').classes()).toContain('n-num')
  })
})

describe('teclado', () => {
  it('flecha derecha e izquierda mueven la tarea un día y lo anuncian', async () => {
    const view = await show()
    await key(view, 'ArrowRight')
    expect(last(view, 'task-change')).toEqual([{ id: 'a', start: '2026-12-02', end: '2026-12-05' }])
    expect(live(view)).toBe('Análisis: del 2 dic 2026 al 5 dic 2026')
    await key(view, 'ArrowLeft')
    expect(last(view, 'task-change')).toEqual([{ id: 'a', start: '2026-11-30', end: '2026-12-03' }])
  })

  it('Alt más flecha cambia solo el fin y no pasa del inicio', async () => {
    const view = await show()
    await key(view, 'ArrowRight', { altKey: true })
    expect(last(view, 'task-change')).toEqual([{ id: 'a', start: '2026-12-01', end: '2026-12-05' }])
    await key(view, 'ArrowLeft', { altKey: true }, 2)
    expect(view.emitted('task-change')).toHaveLength(2)
    await view.setProps({ tasks: [{ id: 'z', name: 'Z', start: '2026-12-01', end: '2026-12-01' }] })
    await key(view, 'ArrowLeft', { altKey: true })
    expect(view.emitted('task-change')).toHaveLength(2)
  })

  it('Enter y Espacio eligen la tarea y emiten task-select', async () => {
    const view = await show()
    await key(view, 'Enter')
    expect(last(view, 'task-select')).toEqual(['a'])
    await key(view, ' ', {}, 1)
    expect(last(view, 'task-select')).toEqual(['b'])
    expect(view.get('.panel').attributes('aria-label')).toBe('Editar Diseño')
    expect(bars(view)[1].attributes('aria-current')).toBe('true')
  })

  it('un clic en la barra, entregado por la biblioteca, elige la tarea', async () => {
    const view = await show()
    engine().click('t2')
    await flushPromises()
    expect(last(view, 'task-select')).toEqual(['c'])
    engine().options.on_click?.({ id: 'desconocida' } as never)
    expect(view.emitted('task-select')).toHaveLength(1)
  })

  it.each([
    ['ArrowDown', 0, 1],
    ['ArrowUp', 1, 0],
    ['End', 0, 2],
    ['Home', 2, 0],
    ['ArrowUp', 0, 0],
    ['ArrowDown', 2, 2],
  ])('%s desde la barra %i enfoca la barra %i', async (name, from, to) => {
    const view = await show()
    await key(view, name, {}, from)
    expect(document.activeElement).toBe(bars(view)[to].element)
    expect(bars(view)[to].attributes('tabindex')).toBe('0')
  })

  it('las teclas con Ctrl o Meta y las que no se usan se dejan pasar', async () => {
    const view = await show()
    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', ctrlKey: true, bubbles: true, cancelable: true })
    bars(view)[0].element.dispatchEvent(event)
    const other = new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true })
    bars(view)[0].element.dispatchEvent(other)
    expect(event.defaultPrevented || other.defaultPrevented).toBe(false)
    expect(view.emitted('task-change')).toBeUndefined()
  })

  it('una tecla sobre algo que no es una barra se ignora', async () => {
    const view = await show()
    await view.get('.board').trigger('keydown', { key: 'ArrowRight' })
    expect(view.emitted('task-change')).toBeUndefined()
  })

  it('en solo lectura no mueve ni muestra el panel, pero sí navega y elige', async () => {
    const view = await show({ readonly: true })
    await key(view, 'ArrowRight')
    expect(view.emitted('task-change')).toBeUndefined()
    await key(view, 'ArrowDown')
    expect(document.activeElement).toBe(bars(view)[1].element)
    await key(view, 'Enter')
    expect(last(view, 'task-select')).toEqual(['a'])
    expect(view.find('.panel').exists()).toBe(false)
    expect(view.element.querySelector('.link-handle')).toBeNull()
  })

  it('Escape sin nada que cancelar no se consume', async () => {
    const view = await show()
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    bars(view)[0].element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })
})

describe('arrastre', () => {
  const dates = (start: string, end: string) => [new Date(`${start}T00:00:00`), new Date(`${end}T23:59:59`)] as const

  it('emite task-change solo al soltar y con las últimas fechas', async () => {
    const view = await show()
    await bars(view)[0].trigger('mousedown')
    engine().changeDates('t0', ...dates('2026-12-02', '2026-12-05'))
    engine().changeDates('t0', ...dates('2026-12-03', '2026-12-06'))
    expect(view.emitted('task-change')).toBeUndefined()
    window.dispatchEvent(new MouseEvent('mouseup'))
    await flushPromises()
    expect(view.emitted('task-change')).toEqual([[{ id: 'a', start: '2026-12-03', end: '2026-12-06' }]])
    expect(live(view)).toContain('Análisis')
  })

  it('no emite si las fechas vuelven al origen, ni cambios fuera de un arrastre', async () => {
    const view = await show()
    engine().changeDates('t0', ...dates('2026-12-02', '2026-12-05'))
    await bars(view)[0].trigger('mousedown')
    engine().changeDates('t0', ...dates('2026-12-01', '2026-12-04'))
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(view.emitted('task-change')).toBeUndefined()
  })

  it('arrastrar dos barras emite un cambio por cada una; una clave desconocida se ignora', async () => {
    const view = await show()
    await bars(view)[0].trigger('mousedown')
    engine().changeDates('t0', ...dates('2026-12-02', '2026-12-05'))
    engine().changeDates('t1', ...dates('2026-12-06', '2026-12-11'))
    engine().options.on_date_change?.({ id: 'fantasma' } as never, ...dates('2026-12-06', '2026-12-11'))
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(view.emitted('task-change')).toHaveLength(2)
  })

  it('tras soltar repinta desde las tareas aunque el padre rechace el cambio', async () => {
    const view = await show()
    await bars(view)[0].trigger('mousedown')
    engine().changeDates('t0', ...dates('2026-12-02', '2026-12-05'))
    engine().$container.append(Object.assign(document.createElement('div'), { className: 'extras' }))
    const refreshes = engine().calls.filter((call) => call === 'refresh').length
    window.dispatchEvent(new MouseEvent('mouseup'))
    await flushPromises()
    expect(view.emitted('task-change')).toHaveLength(1)
    expect(engine().calls.filter((call) => call === 'refresh').length).toBe(refreshes + 1)
    expect(engine().tasks.find((task) => task.id === 't0')?.start).toBe('2026-12-01')
    expect(view.element.querySelector('animate, .extras')).toBeNull()
  })

  it('Escape durante el arrastre lo cancela, restaura el dibujo y no emite', async () => {
    const view = await show()
    await bars(view)[0].trigger('mousedown')
    engine().changeDates('t0', ...dates('2026-12-02', '2026-12-05'))
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    bars(view)[0].element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    const refreshes = engine().calls.filter((call) => call === 'refresh').length
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(view.emitted('task-change')).toBeUndefined()
    expect(engine().calls.filter((call) => call === 'refresh').length).toBe(refreshes + 1)
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(view.emitted('task-change')).toBeUndefined()
  })

  it('en solo lectura o fuera de una barra no empieza el arrastre', async () => {
    const view = await show()
    await view.get('.board').trigger('mousedown')
    engine().changeDates('t0', ...dates('2026-12-02', '2026-12-05'))
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(view.emitted('task-change')).toBeUndefined()
    await view.setProps({ readonly: true })
    await bars(view)[0].trigger('mousedown')
    engine().changeDates('t0', ...dates('2026-12-02', '2026-12-05'))
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(view.emitted('task-change')).toBeUndefined()
  })

  it('al desmontar retira la escucha de mouseup', async () => {
    const view = await show()
    await bars(view)[0].trigger('mousedown')
    const remove = vi.spyOn(window, 'removeEventListener')
    view.unmount()
    expect(remove).toHaveBeenCalledWith('mouseup', expect.any(Function))
  })
})

describe('alternativa sin arrastre', () => {
  async function select(view: VueWrapper, index = 1) {
    await key(view, 'Enter', {}, index)
  }
  const press = (view: VueWrapper, name: string) => view.get(`.actions button:nth-child(${name})`)

  it.each([
    ['1', { start: '2026-12-04', end: '2026-12-09' }],
    ['2', { start: '2026-12-06', end: '2026-12-11' }],
    ['3', { start: '2026-12-04', end: '2026-12-10' }],
    ['4', { start: '2026-12-06', end: '2026-12-10' }],
    ['5', { start: '2026-12-05', end: '2026-12-09' }],
    ['6', { start: '2026-12-05', end: '2026-12-11' }],
  ])('el botón %s emite el mismo evento que el arrastre', async (position, expected) => {
    const view = await show()
    await select(view)
    await press(view, position).trigger('click')
    expect(last(view, 'task-change')).toEqual([{ id: 'b', ...expected }])
  })

  it('los botones salen del diccionario', async () => {
    const view = await show()
    await select(view)
    expect(view.findAll('.actions button').map((button) => button.text())).toEqual([
      'Mover un día antes',
      'Mover un día después',
      'Adelantar el inicio un día',
      'Atrasar el inicio un día',
      'Adelantar el fin un día',
      'Atrasar el fin un día',
    ])
  })

  it('lista las dependencias y permite quitarlas', async () => {
    const view = await show()
    await select(view)
    expect(view.get('.deps').attributes('aria-label')).toBe('Dependencias')
    expect(view.get('.dep-name').text()).toBe('Análisis')
    await view.get('.deps button').trigger('click')
    expect(last(view, 'dependency-remove')).toEqual([{ id: 'b', dependsOn: 'a' }])
    expect(live(view)).toBe('Diseño ya no depende de Análisis')
    expect(view.get('.deps button').attributes('aria-label')).toBe('Quitar dependencia de Análisis')
  })

  it('sin dependencias lo dice', async () => {
    const view = await show()
    await select(view, 2)
    expect(view.get('.muted').text()).toBe('Sin dependencias')
  })

  it('la lista de candidatos excluye lo que cerraría un ciclo', async () => {
    const view = await show()
    await select(view, 0)
    expect(view.getComponent(NebulaSelect).props('options')).toEqual([{ value: 'c', label: 'Pruebas' }])
  })

  it('sin candidatas explica por que no hay selector', async () => {
    const view = await show({ tasks: [{ id: 'solo', name: 'Unica', start: '2026-12-01', end: '2026-12-02' }] })
    await bars(view)[0].trigger('keydown', { key: 'Enter' })
    expect(view.find('.add').exists()).toBe(false)
    expect(view.text()).toContain('Ninguna otra tarea puede agregarse como dependencia')
  })

  it('agrega la dependencia elegida y limpia el selector', async () => {
    const view = await show()
    await select(view, 2)
    const add = view.get('.add > button')
    expect(add.attributes('disabled')).toBeDefined()
    await view.getComponent(NebulaSelect).vm.$emit('update:modelValue', 'a')
    await add.trigger('click')
    expect(last(view, 'dependency-add')).toEqual([{ id: 'c', dependsOn: 'a' }])
    expect(live(view)).toBe('Pruebas ahora depende de Análisis')
    expect(add.attributes('disabled')).toBeDefined()
  })

  it('no agrega nada si no hay una opción elegida', async () => {
    const view = await show()
    await select(view, 2)
    await view.get('.add > button').trigger('click')
    expect(view.emitted('dependency-add')).toBeUndefined()
  })

  it('una dependencia que cerraría un ciclo se rechaza con error', async () => {
    const view = await show()
    await select(view, 0)
    await view.getComponent(NebulaSelect).vm.$emit('update:modelValue', 'b')
    await view.get('.add > button').trigger('click')
    expect(view.emitted('dependency-add')).toBeUndefined()
    expect(last(view, 'error')).toEqual(['dependency-cycle'])
  })

  it('el resumen muestra fechas y avance regionales', async () => {
    const view = await show()
    await select(view)
    expect(view.get('.summary').text()).toContain('5 dic 2026 – 10 dic 2026 · 60%')
  })
})

describe('crear dependencias arrastrando', () => {
  async function drag(view: VueWrapper, from: number, over: number | null, finish = true) {
    const handle = engine().$container.querySelectorAll('.link-handle')[from]
    handle.dispatchEvent(pointer('pointerdown'))
    const target = over === null ? null : engine().$container.querySelectorAll('.bar')[over]
    vi.spyOn(document, 'elementFromPoint').mockReturnValue(target)
    if (finish) window.dispatchEvent(pointer('pointerup'))
    await flushPromises()
    return view
  }

  it('soltar sobre otra barra hace que esa dependa de la de origen', async () => {
    const view = await show()
    await drag(view, 1, 2)
    expect(last(view, 'dependency-add')).toEqual([{ id: 'c', dependsOn: 'b' }])
    expect(live(view)).toBe('Pruebas ahora depende de Diseño')
  })

  it('soltar en vacío o sobre la misma barra cancela', async () => {
    const view = await show()
    await drag(view, 0, null)
    expect(live(view)).toBe('Dependencia cancelada')
    await drag(view, 0, 0)
    expect(view.emitted('dependency-add')).toBeUndefined()
  })

  it('un enlace que cerraría un ciclo o que ya existe emite error', async () => {
    const view = await show()
    await drag(view, 1, 0)
    expect(last(view, 'error')).toEqual(['dependency-cycle'])
    await drag(view, 0, 1)
    expect(last(view, 'error')).toEqual(['invalid-dependency'])
    expect(view.emitted('dependency-add')).toBeUndefined()
  })

  it('Escape cancela el enlace en curso', async () => {
    const view = await show()
    await drag(view, 0, 1, false)
    expect(engine().$svg.querySelector('.link-preview')).not.toBeNull()
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    bars(view)[0].element.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
    expect(engine().$svg.querySelector('.link-preview')).toBeNull()
    await flushPromises()
    expect(live(view)).toBe('Dependencia cancelada')
    window.dispatchEvent(pointer('pointerup'))
    expect(view.emitted('dependency-add')).toBeUndefined()
  })

  it('un segundo pointerdown sustituye al enlace en curso', async () => {
    const view = await show()
    await drag(view, 0, 1, false)
    await drag(view, 1, 2, false)
    expect(engine().$svg.querySelectorAll('.link-preview')).toHaveLength(1)
    window.dispatchEvent(pointer('pointerup'))
    expect(view.emitted('dependency-add')).toHaveLength(1)
  })

  it('pointerdown fuera del asa se ignora y en solo lectura no hay asa', async () => {
    const view = await show()
    await view.get('.board').trigger('pointerdown')
    engine().$container.querySelector('.bar')!.dispatchEvent(pointer('pointerdown'))
    expect(engine().$svg.querySelector('.link-preview')).toBeNull()
    await view.setProps({ readonly: true })
    const handle = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    handle.setAttribute('class', 'link-handle')
    engine().$svg.append(handle)
    handle.dispatchEvent(pointer('pointerdown'))
    expect(engine().$svg.querySelector('.link-preview')).toBeNull()
  })

  it('al desmontar cancela el enlace sin avisar', async () => {
    const view = await show()
    await drag(view, 0, 1, false)
    view.unmount()
    expect(document.querySelector('.link-preview')).toBeNull()
  })
})
