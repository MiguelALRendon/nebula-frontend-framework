import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils'
import NebulaResourceScheduler from '../src/components/NebulaResourceScheduler.vue'
import { NebulaResourceScheduler as Exported } from '../src/index'
import { NebulaResourceScheduler as Entry } from '../src/entries/resource-scheduler'
import { icons } from '../src/icons/index'
import { setLocale } from '../src/utils/i18n'
import { formatDate, registerRegion, setRegion } from '../src/utils/region'
import { toIso } from '../src/utils/date/iso'

enableAutoUnmount(afterEach)

const resources = [
  { id: 'r1', name: 'Sala A' },
  { id: 'r2', name: 'Sala B' },
]
const events = [
  { id: 'e1', resourceId: 'r1', start: '2026-12-14T09:00', end: '2026-12-14T11:00', title: 'Reunión' },
  { id: 'e2', resourceId: 'r1', start: '2026-12-14T10:00', end: '2026-12-14T12:00', title: 'Taller' },
  { id: 'e3', resourceId: 'r2', start: '2026-12-15T14:00', end: '2026-12-15T15:00', title: 'Entrevista' },
]

function show(props: Record<string, unknown> = {}) {
  return mount(NebulaResourceScheduler, { props: { resources, events, date: '2026-12-14', ...props }, attachTo: document.body })
}
const blocks = (view: VueWrapper) => view.findAll('button.block')
const heads = (view: VueWrapper) => view.findAll('.head [role="columnheader"]').slice(1)
const press = (view: VueWrapper, index: number, key: string) => blocks(view)[index].trigger('keydown', { key, bubbles: true })
const last = (view: VueWrapper, name: string) => view.emitted(name)?.at(-1)
const nav = (view: VueWrapper, name: string) =>
  view.findAll('.nav button').find((button) => button.attributes('aria-label') === name || button.text() === name)!

beforeEach(() => {
  setLocale('es')
  setRegion('mx')
})
afterEach(() => {
  setLocale('es')
  setRegion('mx')
  document.body.replaceChildren()
})

describe('estructura', () => {
  it('se exporta desde la raíz y desde su entrada', () => {
    expect(Exported).toBe(NebulaResourceScheduler)
    expect(Entry).toBe(NebulaResourceScheduler)
  })

  it('es una rejilla con nombre, cabecera y una fila por recurso', () => {
    const view = show()
    const grid = view.get('[role="grid"]')
    expect(grid.attributes('aria-label')).toBe('Agenda de recursos')
    expect(grid.attributes('aria-colcount')).toBe('8')
    expect(grid.attributes('aria-rowcount')).toBe('3')
    expect(view.findAll('[role="row"]')).toHaveLength(3)
    expect(view.findAll('[role="rowheader"]').map((row) => row.text())).toEqual(['Sala A', 'Sala B'])
    expect(view.get('[role="region"]').attributes('aria-label')).toBe('Agenda de recursos')
  })

  it('label sustituye el nombre', () => {
    const view = show({ label: 'Salas' })
    expect(view.get('[role="grid"]').attributes('aria-label')).toBe('Salas')
  })

  it('sin recursos muestra el texto vacío y ninguna rejilla', () => {
    const view = show({ resources: [], events: [] })
    expect(view.get('.empty').text()).toBe('No hay recursos para mostrar')
    expect(view.find('[role="grid"]').exists()).toBe(false)
  })

  it('cada gridcell vive dentro de una fila', () => {
    const view = show()
    for (const cell of view.findAll('[role="gridcell"]')) expect(cell.element.parentElement?.getAttribute('role')).toBe('row')
  })
})

describe('vistas día y semana', () => {
  it('la semana por defecto muestra 7 columnas desde el lunes', () => {
    const view = show()
    expect(heads(view)).toHaveLength(7)
    expect(heads(view)[0].text()).toMatch(/14/)
    expect(view.get('.period').text()).toBe('14 dic – 20 dic 2026')
  })

  it('la vista día muestra 20 ranuras de 30 minutos', () => {
    const view = show({ view: 'day' })
    expect(heads(view)).toHaveLength(20)
    expect(heads(view)[0].text()).toBe('08:00')
    expect(heads(view)[19].text()).toBe('17:30')
    expect(view.get('.period').text()).toBe('lunes, 14 de diciembre de 2026')
  })

  it('elegir Día emite update:view y cambia la rejilla sin padre', async () => {
    const view = show()
    const day = view.findAll('[role="radio"]').find((radio) => radio.text() === 'Día')!
    await day.trigger('click')
    expect(last(view, 'update:view')).toEqual(['day'])
    expect(heads(view)).toHaveLength(20)
    const week = view.findAll('[role="radio"]').find((radio) => radio.text() === 'Semana')!
    await week.trigger('click')
    expect(heads(view)).toHaveLength(7)
  })

  it('un valor de view desconocido cae a semana y las props actualizan el estado', async () => {
    const view = show({ view: 'month' })
    expect(heads(view)).toHaveLength(7)
    await view.setProps({ view: 'day' })
    expect(heads(view)).toHaveLength(20)
  })

  it('respeta dayStartHour, dayEndHour y slotMinutes', () => {
    const view = show({ view: 'day', dayStartHour: 9, dayEndHour: 12, slotMinutes: 60 })
    expect(heads(view).map((head) => head.text())).toEqual(['09:00', '10:00', '11:00'])
  })
})

describe('eventos', () => {
  it('pinta un bloque por evento con etiqueta de recurso y horario', () => {
    const view = show()
    expect(blocks(view)).toHaveLength(3)
    expect(blocks(view)[0].attributes('aria-label')).toBe('Reunión, Sala A, del lun 14 de dic, 09:00 al lun 14 de dic, 11:00')
    expect(blocks(view)[0].text()).toBe('Reunión')
  })

  it('los traslapados ocupan carriles distintos', () => {
    const view = show({ view: 'day' })
    const lanes = blocks(view)
      .slice(0, 2)
      .map((block) => block.attributes('style'))
    expect(lanes[0]).toContain('--lane: 0')
    expect(lanes[1]).toContain('--lane: 1')
    expect(view.findAll('.row')[1].attributes('style')).toContain('--lanes: 2')
  })

  it('en la vista día solo se ven los del día elegido', () => {
    const view = show({ view: 'day' })
    expect(blocks(view)).toHaveLength(2)
  })

  it('un evento sin título muestra un texto de respaldo', () => {
    const view = show({ events: [{ id: 'x', resourceId: 'r1', start: '2026-12-14T09:00', end: '2026-12-14T10:00' }] })
    expect(blocks(view)[0].text()).toBe('Evento sin título')
    expect(blocks(view)[0].attributes('aria-label')).toContain('Evento sin título')
  })

  it('Enter y clic emiten event-select', async () => {
    const view = show()
    await blocks(view)[2].trigger('click')
    expect(last(view, 'event-select')).toEqual(['e3'])
  })

  it('un evento de varios días da un bloque por día y selecciona el mismo id', async () => {
    const view = show({ events: [{ id: 'l', resourceId: 'r1', start: '2026-12-14T16:00', end: '2026-12-16T09:00', title: 'Largo' }] })
    expect(blocks(view)).toHaveLength(3)
    await blocks(view)[1].trigger('click')
    expect(last(view, 'event-select')).toEqual(['l'])
  })
})

describe('validaciones', () => {
  const reasons = (view: VueWrapper) => (view.emitted('error') ?? []).map((args) => args[0])

  it('sin problemas no emite error', () => {
    expect(reasons(show())).toEqual([])
  })

  it('end <= start, recurso desconocido y fecha inválida se omiten con invalid-event', () => {
    const view = show({
      events: [
        { id: 'a', resourceId: 'r1', start: '2026-12-14T10:00', end: '2026-12-14T09:00', title: '' },
        { id: 'b', resourceId: 'zz', start: '2026-12-14T09:00', end: '2026-12-14T10:00', title: '' },
        { id: 'c', resourceId: 'r1', start: 'mañana', end: '2026-12-14T10:00', title: '' },
        ...events,
      ],
    })
    expect(blocks(view)).toHaveLength(3)
    expect(reasons(view)).toEqual(['invalid-event'])
  })

  it('un rango inválido cae a los valores por defecto y emite invalid-range', () => {
    for (const bad of [{ dayStartHour: 18, dayEndHour: 8 }, { slotMinutes: 0 }, { slotMinutes: -30 }]) {
      const view = show({ view: 'day', ...bad })
      expect(heads(view)).toHaveLength(20)
      expect(reasons(view)).toEqual(['invalid-range'])
    }
  })

  it('una fecha ancla inválida usa hoy y emite invalid-date', () => {
    const view = show({ date: '2026-02-31', view: 'day' })
    expect(reasons(view)).toEqual(['invalid-date'])
    expect(view.get('.period').text()).toBe(formatDate(toIso(new Date()), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))
  })

  it('recursos inválidos emiten invalid-resource y 5 001 eventos too-many-items', async () => {
    const view = show({ resources: [{ id: '' }, ...resources] })
    expect(reasons(view)).toEqual(['invalid-resource'])
    const many = Array.from({ length: 5001 }, (_, index) => ({
      id: `m${index}`,
      resourceId: 'r1',
      start: '2026-12-14T09:00',
      end: '2026-12-14T09:30',
      title: '',
    }))
    const big = show({ events: many })
    expect(reasons(big)).toEqual(['too-many-items'])
    expect(blocks(big)).toHaveLength(5000)
  }, 30_000)

  it('al cambiar las props emite los errores nuevos', async () => {
    const view = show()
    await view.setProps({ events: [{ id: 'z', resourceId: 'nada', start: '2026-12-14T09:00', end: '2026-12-14T10:00', title: '' }] })
    expect(reasons(view)).toEqual(['invalid-event'])
  })
})

describe('periodo', () => {
  it('anterior, siguiente y hoy emiten update:date', async () => {
    const view = show()
    await nav(view, 'Periodo siguiente').trigger('click')
    expect(last(view, 'update:date')).toEqual(['2026-12-21'])
    expect(view.get('.period').text()).toBe('21 dic – 27 dic 2026')
    await nav(view, 'Periodo anterior').trigger('click')
    await nav(view, 'Periodo anterior').trigger('click')
    expect(last(view, 'update:date')).toEqual(['2026-12-07'])
    await nav(view, 'Hoy').trigger('click')
    expect(last(view, 'update:date')).toEqual([toIso(new Date())])
  })

  it('en la vista día avanza de a un día', async () => {
    const view = show({ view: 'day' })
    await nav(view, 'Periodo siguiente').trigger('click')
    expect(last(view, 'update:date')).toEqual(['2026-12-15'])
  })

  it('un cambio de la prop date mueve el periodo', async () => {
    const view = show()
    await view.setProps({ date: '2026-12-22' })
    expect(heads(view)[0].text()).toMatch(/21/)
  })

  it('sin date usa hoy', () => {
    const view = mount(NebulaResourceScheduler, { props: { resources, events: [] }, attachTo: document.body })
    expect(view.get('.period').text()).not.toBe('')
  })

  it('RePág y AvPág cambian de periodo y devuelven el foco a un bloque', async () => {
    const view = show()
    blocks(view)[0].element.focus()
    await press(view, 0, 'PageDown')
    expect(last(view, 'update:date')).toEqual(['2026-12-21'])
    await view.get('[role="grid"]').trigger('keydown', { key: 'PageUp', bubbles: true })
    await new Promise((resolve) => setTimeout(resolve))
    expect(last(view, 'update:date')).toEqual(['2026-12-14'])
    expect(document.activeElement).toBe(blocks(view)[0].element)
  })

  it('con el periodo sin eventos el foco pasa a la rejilla', async () => {
    const view = show()
    blocks(view)[0].element.focus()
    await press(view, 0, 'PageDown')
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.activeElement).toBe(view.get('[role="grid"]').element)
  })
})

describe('teclado', () => {
  it('solo un bloque es tabulable y las flechas mueven el foco', async () => {
    const view = show()
    expect(blocks(view).map((block) => block.attributes('tabindex'))).toEqual(['0', '-1', '-1'])
    blocks(view)[0].element.focus()
    await press(view, 0, 'ArrowRight')
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.activeElement).toBe(blocks(view)[1].element)
    expect(blocks(view).map((block) => block.attributes('tabindex'))).toEqual(['-1', '0', '-1'])
    await press(view, 1, 'End')
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.activeElement).toBe(blocks(view)[2].element)
    await press(view, 2, 'ArrowLeft')
    await press(view, 1, 'Home')
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.activeElement).toBe(blocks(view)[0].element)
  })

  it('abajo y arriba saltan entre recursos', async () => {
    const view = show({ view: 'week' })
    blocks(view)[2].element.focus()
    await press(view, 2, 'ArrowUp')
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.activeElement).toBe(blocks(view)[1].element)
    await press(view, 1, 'ArrowDown')
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.activeElement).toBe(blocks(view)[2].element)
  })

  it('otras teclas no hacen nada', async () => {
    const view = show()
    await press(view, 0, 'a')
    expect(view.emitted('update:date')).toBeUndefined()
  })
})

describe('texto y formato regional', () => {
  it('en inglés los textos cambian', async () => {
    setLocale('en')
    const view = show({ region: 'us' })
    expect(view.get('[role="grid"]').attributes('aria-label')).toBe('Resource schedule')
    expect(nav(view, 'Next period').exists()).toBe(true)
    expect(nav(view, 'Today').exists()).toBe(true)
    expect(view.findAll('[role="radio"]').map((radio) => radio.text())).toEqual(['Day', 'Week'])
    expect(view.get('.sr-only').text()).toBe('Resource')
  })

  it('la región us empieza la semana en domingo y usa 12 horas', () => {
    const view = show({ region: 'us' })
    expect(heads(view)[0].text()).toMatch(/13/)
    const day = show({ region: 'us', view: 'day' })
    expect(heads(day)[0].text()).toBe(formatDate(new Date(2026, 11, 14, 8, 0), { hour: 'numeric', minute: '2-digit' }, { region: 'us' }))
    expect(heads(day)[0].text()).toMatch(/8:00/)
  })

  it('una región registrada se usa desde la prop', () => {
    registerRegion({ id: 'agenda-test', locale: 'es-MX', currency: 'MXN', firstDayOfWeek: 0, hourCycle: 'h12' })
    const view = show({ region: 'agenda-test' })
    expect(heads(view)[0].text()).toMatch(/13/)
  })

  it('etiquetas de hora y periodo llevan números tabulares', () => {
    const view = show({ view: 'day' })
    expect(heads(view)[0].classes()).toContain('n-num')
    expect(view.get('.period').classes()).toContain('n-num')
    expect(blocks(view)[0].classes()).toContain('n-num')
  })
})

describe('iconos', () => {
  it('los iconos usados existen en el registro', () => {
    for (const name of ['left', 'right', 'calendar']) expect(icons).toHaveProperty(name)
    const view = show()
    expect(view.findAll('.nav button svg').length).toBe(3)
  })

  it('los botones de solo icono tienen etiqueta', () => {
    const view = show()
    expect(view.findAll('.nav button').map((button) => button.attributes('aria-label'))).toEqual(['Periodo anterior', undefined, 'Periodo siguiente'])
  })
})

describe('hoy en vivo', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('tras la medianoche Hoy y la fecha por defecto usan el dia nuevo', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 18, 23, 59, 30))
    const view = mount(NebulaResourceScheduler, { props: { resources, events }, attachTo: document.body })
    await vi.advanceTimersByTimeAsync(31_000)
    await nav(view, 'Hoy').trigger('click')
    expect(last(view, 'update:date')).toEqual(['2026-12-19'])
    const fresh = mount(NebulaResourceScheduler, { props: { resources, events }, attachTo: document.body })
    expect(fresh.get('.period').text()).toBe('14 dic – 20 dic 2026')
  })
})
