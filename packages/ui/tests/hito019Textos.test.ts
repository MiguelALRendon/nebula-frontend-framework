import { afterEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import NebulaConfirm from '../src/components/NebulaConfirm.vue'
import NebulaPrompt from '../src/components/NebulaPrompt.vue'
import ExpandedView from '../src/components/internal/ExpandedView.vue'
import { confirm, prompt, resetDialogs } from '../src/stores/dialogs'
import { setLocale } from '../src/utils/i18n'
import { dialogNode, mountHosts, settle } from './support/dialog-hosts'
import { createI18n, NEBULA_I18N } from '../src/utils/i18n'
import NebulaLoader from '../src/components/NebulaLoader.vue'
import NebulaToastHost from '../src/components/NebulaToastHost.vue'
import NebulaFloatingBar from '../src/components/NebulaFloatingBar.vue'
import NebulaField from '../src/components/NebulaField.vue'
import NebulaSelect from '../src/components/NebulaSelect.vue'
import NebulaAreaChart from '../src/charts/NebulaAreaChart.vue'
import NebulaBarChart from '../src/charts/NebulaBarChart.vue'
import NebulaDonutChart from '../src/charts/NebulaDonutChart.vue'
import { createToastsStore, NEBULA_TOASTS } from '../src/stores/toasts'
import { formatList } from '../src/utils/chartFormat'
import { es } from '../src/utils/i18n/es'
import { en } from '../src/utils/i18n/en'

enableAutoUnmount(afterEach)
afterEach(async () => {
  resetDialogs()
  await settle()
  setLocale('es')
  document.body.innerHTML = ''
})

const inEnglish = { [NEBULA_I18N as symbol]: createI18n({ locale: 'en' }) }
const inSpanish = { [NEBULA_I18N as symbol]: createI18n({ locale: 'es' }) }
const KEYS = [
  'nebula.loader.label',
  'nebula.loader.brand',
  'nebula.toast.region',
  'nebula.toast.close',
  'nebula.floatingbar.label',
  'nebula.field.required',
  'nebula.chart.areaLabel',
  'nebula.chart.barLabel',
  'nebula.chart.donutLabel',
]

describe('textos de los componentes existentes en el diccionario', () => {
  it.each(KEYS)('la clave %s existe en español e inglés con los mismos marcadores', (key) => {
    expect(es[key]).toBeTruthy()
    expect(en[key]).toBeTruthy()
    expect((es[key].match(/\{\w+\}/g) ?? []).sort()).toEqual((en[key].match(/\{\w+\}/g) ?? []).sort())
  })

  it('un texto del dominio no sale del diccionario', () => {
    const w = mount(NebulaLoader, { props: { label: 'Procesando pedido' }, global: { provide: inEnglish } })
    expect(w.attributes('aria-label')).toBe('Procesando pedido')
    expect(
      mount(NebulaBarChart, { props: { labels: ['a'], a: [1], aName: 'Ventas' }, global: { provide: inEnglish } })
        .find('.bars')
        .attributes('aria-label'),
    ).toBe('Bars: Ventas')
  })

  it('NebulaLoader cambia de idioma sin tocar el componente', () => {
    expect(mount(NebulaLoader, { global: { provide: inEnglish } }).attributes('aria-label')).toBe('Loading')
    expect(mount(NebulaLoader, { global: { provide: inSpanish } }).attributes('aria-label')).toBe('Cargando')
    expect(mount(NebulaLoader, { props: { mode: 'static' }, global: { provide: inEnglish } }).attributes('aria-label')).toBe('Nébula')
  })

  it('NebulaToastHost traduce la región y el botón de cerrar', async () => {
    const store = createToastsStore()
    store.notify('info', 'hola')
    const view = mount(NebulaToastHost, {
      global: { provide: { ...inEnglish, [NEBULA_TOASTS as symbol]: store } },
      attachTo: document.body,
    })
    await view.vm.$nextTick()
    expect(document.body.querySelector('[data-toast-host]')!.getAttribute('aria-label')).toBe('Notifications')
    expect(document.body.querySelector('.toast button')!.getAttribute('aria-label')).toBe('Close notification')
  })

  it('NebulaFloatingBar traduce el nombre de la barra', () => {
    const view = mount(NebulaFloatingBar, { props: { show: true }, global: { provide: inEnglish, stubs: { teleport: true } } })
    expect(view.find('[role=toolbar]').attributes('aria-label')).toBe('Actions on the selection')
  })

  it('NebulaField traduce la nota de obligatorio', () => {
    const view = mount(NebulaField, { props: { label: 'Nombre', required: true }, global: { provide: inEnglish } })
    expect(view.find('.sr-only').text()).toBe('(required)')
  })

  it('NebulaSelect usa el diccionario para su texto por defecto', () => {
    const select = mount(NebulaSelect, { props: { modelValue: '', options: [], label: 'Estado' }, global: { provide: inEnglish } })
    expect(select.text()).toContain('Select…')
  })

  it('las gráficas nombran sus series en el idioma activo', () => {
    const area = mount(NebulaAreaChart, {
      props: {
        labels: ['a', 'b'],
        series: [
          { name: 'Ingresos', values: [1, 2] },
          { name: 'Gastos', values: [2, 1] },
        ],
      },
      global: { provide: inEnglish },
    })
    expect(area.find('svg').attributes('aria-label')).toBe('Chart of Ingresos and Gastos')
    const bar = mount(NebulaBarChart, { props: { labels: ['a'], a: [1], b: [2], aName: 'A', bName: 'B' }, global: { provide: inEnglish } })
    expect(bar.find('.bars').attributes('aria-label')).toBe('Bars: A and B')
    const donut = mount(NebulaDonutChart, { props: { items: [{ label: 'Activos', value: 3 }] }, global: { provide: inEnglish } })
    expect(donut.find('svg').attributes('aria-label')).toBe('Distribution: Activos 3')
  })

  it('formatList sigue el idioma y no falla con una lista vacía', () => {
    expect(formatList(['a', 'b', 'c'], 'es')).toBe('a, b y c')
    expect(formatList(['a', 'b', 'c'], 'en')).toBe('a, b, and c')
    expect(formatList([], 'es')).toBe('')
  })

  it.each([
    ['NebulaConfirm', () => void confirm({ title: 'x' }), NebulaConfirm],
    ['NebulaPrompt', () => void prompt({ title: 'x' }), NebulaPrompt],
  ])('el botón de cerrar de %s sale del diccionario en inglés', async (_name, open, host) => {
    setLocale('en')
    mountHosts(host)
    open()
    await settle()
    expect(dialogNode().querySelector('[aria-label="Close window"]')).not.toBeNull()
  })

  it('la vista ampliada de NebulaTreeSelect y NebulaSortableList cierra con el texto del idioma', () => {
    const view = mount(ExpandedView, { props: { open: true, size: 'popup', title: 'Vista' }, global: { provide: inEnglish }, attachTo: document.body })
    expect(document.body.querySelector('[aria-label="Close window"]')).not.toBeNull()
    view.unmount()
    mount(ExpandedView, { props: { open: true, size: 'full', title: 'Vista' }, global: { provide: inEnglish }, attachTo: document.body })
    expect(document.body.querySelector('.close')!.textContent).toContain('Close')
  })
})
