import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import NebulaDialog from '../src/components/NebulaDialog.vue'
import NebulaConfirm from '../src/components/NebulaConfirm.vue'
import NebulaNotificationCenter from '../src/components/NebulaNotificationCenter.vue'
import { confirm, resetDialogs } from '../src/stores/dialogs'
import { defineComponent, h, ref } from 'vue'
import { dialogNodes, settle } from './support/dialog-hosts'
import {
  createNotificationsStore,
  NEBULA_NOTIFICATIONS,
  notifications,
  pushNotification,
  resetNotifications,
  type NebulaNotification,
} from '../src/stores/notifications'
import { setLocale } from '../src/utils/i18n'
import { formatDate, setRegion } from '../src/utils/region'

enableAutoUnmount(afterEach)
beforeEach(() => resetNotifications())
afterEach(() => {
  resetDialogs()
  setLocale('es')
  setRegion('mx')
  document.body.innerHTML = ''
})

const at = new Date(2026, 11, 13, 15, 45).getTime()
const items: NebulaNotification[] = [
  { id: 1, tone: 'info', title: 'viejo', createdAt: at - 1000, read: true },
  { id: 2, tone: 'error', title: 'nuevo', text: 'detalle', createdAt: at, read: false },
]

const center = (props: Record<string, unknown> = {}, provide = {}) =>
  mount(NebulaNotificationCenter, { props, attachTo: document.body, global: { provide, stubs: { teleport: true } } })
type Center = ReturnType<typeof center>

const bell = (view: Center) => view.find('.bell button')
const rows = (view: Center) => view.findAll('li')
const bubble = (view: Center) => (view.find('.bubble').exists() ? view.find('.bubble').text() : null)

async function open(view: Center) {
  await bell(view).trigger('click')
  await flushPromises()
}

const escape = async (target: EventTarget = document.activeElement ?? document.body) => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  await flushPromises()
}

describe('NebulaNotificationCenter', () => {
  it('vacío: sin burbuja, con mensaje y sin botón de marcar todo', async () => {
    const view = center()
    expect(bubble(view)).toBeNull()
    expect(view.find('.sr-only').text()).toBe('Sin leer: 0')
    await open(view)
    expect(view.find('.empty').text()).toBe('Sin notificaciones')
    expect(view.find('.all').exists()).toBe(false)
  })

  it('abre con la campana, enfoca la bandeja y la cierra con el mismo botón', async () => {
    const view = center()
    expect(bell(view).attributes('aria-label')).toBe('Abrir notificaciones')
    expect(bell(view).attributes('aria-expanded')).toBe('false')
    await open(view)
    const panel = view.find('[role="dialog"]')
    expect(bell(view).attributes('aria-expanded')).toBe('true')
    expect(bell(view).attributes('aria-controls')).toBe(panel.attributes('id'))
    expect(panel.attributes('aria-label')).toBe('Notificaciones')
    expect(document.activeElement).toBe(panel.element)
    await open(view)
    expect(view.find('[role="dialog"]').exists()).toBe(false)
  })

  it('Escape cierra y devuelve el foco; ya cerrada no roba nada', async () => {
    const view = center()
    await open(view)
    await escape()
    expect(view.find('[role="dialog"]').exists()).toBe(false)
    expect(document.activeElement).toBe(bell(view).element)
    const other = document.body.appendChild(document.createElement('button'))
    other.focus()
    await escape()
    expect(document.activeElement).toBe(other)
  })

  it('un Escape ya atendido por otra capa no la cierra', async () => {
    const view = center()
    await open(view)
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    event.preventDefault()
    document.dispatchEvent(event)
    await flushPromises()
    expect(view.find('[role="dialog"]').exists()).toBe(true)
  })

  it('un clic fuera la cierra y uno dentro no', async () => {
    const view = center()
    await open(view)
    view.find('h3').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(view.find('[role="dialog"]').exists()).toBe(true)
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
    await flushPromises()
    expect(view.find('[role="dialog"]').exists()).toBe(false)
  })

  it('distingue leídas de no leídas con clase, texto y punto, de la más reciente a la más antigua', async () => {
    const view = center({ items })
    await open(view)
    const [fresh, old] = rows(view)
    expect(fresh.classes()).toEqual(expect.arrayContaining(['unread', 't-error']))
    expect(fresh.find('.dot').exists()).toBe(true)
    expect(fresh.find('.sr-only').text()).toBe('No leído. Marcar como leído')
    expect(fresh.find('.text').text()).toBe('detalle')
    expect(old.classes()).not.toContain('unread')
    expect(old.find('.dot').exists()).toBe(false)
    expect(old.find('.sr-only').exists()).toBe(false)
    expect(old.find('.text').exists()).toBe(false)
    expect(old.find('.tone').exists()).toBe(true)
  })

  it('controlada solo emite y no toca el historial', async () => {
    pushNotification('info', 'del historial')
    const view = center({ items })
    await open(view)
    await rows(view)[0].find('.main').trigger('click')
    await rows(view)[1].find('.main').trigger('click')
    await view.find('.all').trigger('click')
    await rows(view)[0].find('.drop').trigger('click')
    expect([view.emitted('read'), view.emitted('read-all'), view.emitted('remove')]).toEqual([[[2]], [[]], [[2]]])
    expect(notifications).toHaveLength(1)
    expect(notifications[0].read).toBe(false)
    expect(bubble(view)).toBe('1')
  })

  it('sin items usa el historial: leer baja el contador y marcar todo lo quita', async () => {
    for (const title of ['a', 'b']) pushNotification('success', title)
    const view = center()
    await open(view)
    expect(bubble(view)).toBe('2')
    await rows(view)[0].find('.main').trigger('click')
    expect(bubble(view)).toBe('1')
    expect(view.emitted('read')).toEqual([[notifications[0].id]])
    await view.find('.all').trigger('click')
    expect(bubble(view)).toBeNull()
    expect(view.emitted('read-all')).toHaveLength(1)
  })

  it('quitar pasa el foco al aviso vecino y al final a la bandeja, sin cerrarla', async () => {
    for (const title of ['a', 'b']) pushNotification('info', title)
    const view = center()
    await open(view)
    const drop = () => rows(view)[0].find('.drop')
    ;(drop().element as HTMLElement).focus()
    await drop().trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(drop().element)
    await drop().trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(view.find('[role="dialog"]').element)
    expect(notifications).toHaveLength(0)
  })

  it('maxItems limita las filas pero no el contador', async () => {
    for (const title of ['a', 'b', 'c']) pushNotification('info', title)
    const view = center({ maxItems: 2 })
    await open(view)
    expect(rows(view).map((row) => row.find('.title').text())).toEqual(['c', 'b'])
    expect(bubble(view)).toBe('3')
  })

  it('usa el historial inyectado', async () => {
    const own = createNotificationsStore()
    own.pushNotification('warning', 'propio')
    const view = center({}, { [NEBULA_NOTIFICATIONS as symbol]: own })
    await open(view)
    expect(rows(view).map((row) => row.find('.title').text())).toEqual(['propio'])
  })

  it.each(['mx', 'us'])('la hora sigue el formato de la región %s', async (region) => {
    setRegion(region)
    const view = center({ items })
    await open(view)
    const expected = formatDate(at, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    expect(rows(view)[0].find('time').text()).toBe(expected)
    expect(rows(view)[0].find('time').attributes('datetime')).toBe(new Date(at).toISOString())
  })

  it('en inglés no queda texto en español', async () => {
    setLocale('en')
    const view = center({ items })
    await open(view)
    expect(view.find('h3').text()).toBe('Notifications')
    expect(view.find('.all').text()).toBe('Mark all as read')
    expect(rows(view)[0].find('.sr-only').text()).toBe('Unread. Mark as read')
    expect(rows(view)[0].find('.drop').attributes('aria-label')).toBe('Remove notification')
  })

  it('al desmontar abierta retira sus escuchas', async () => {
    const view = center()
    await open(view)
    view.unmount()
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
    document.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  })

  it('sin fecha válida pinta la fila sin hora y no lanza', async () => {
    const broken = [
      { id: 1, tone: 'info', title: 'sin fecha', createdAt: undefined, read: false },
      { id: 2, tone: 'info', title: 'fecha rota', createdAt: Number.NaN, read: false },
      { id: 3, tone: 'info', title: 'con fecha', createdAt: at, read: false },
      { id: 4, tone: 'info', title: 'fuera de rango', createdAt: 9e15, read: false },
    ]
    const view = center({ items: broken })
    await open(view)
    expect(rows(view).map((row) => row.find('.title').text())).toEqual(['con fecha', 'sin fecha', 'fecha rota', 'fuera de rango'])
    expect(view.findAll('time')).toHaveLength(1)
  })

  it('la bandeja no queda debajo de la capa que contiene la campana', async () => {
    const box = document.body.appendChild(document.createElement('div'))
    box.style.zIndex = '1101'
    const view = mount(NebulaNotificationCenter, { attachTo: box.appendChild(document.createElement('div')) })
    await ring(view)
    expect(tray()!.style.zIndex).toContain('1101')
  })

  const tray = () => document.body.querySelector<HTMLElement>('.panel')
  const real = () => mount(NebulaNotificationCenter, { attachTo: document.body })
  const ring = async (view: { find: Center['find'] }) => {
    await view.find('.bell button').trigger('click')
    await settle()
  }

  it('la bandeja sale en body, fuera del contenedor que la recortaría', async () => {
    const view = real()
    await ring(view)
    expect(tray()!.parentElement).toBe(document.body)
    expect(view.element.contains(tray())).toBe(false)
  })

  it('Tab fuera de la bandeja la cierra', async () => {
    const outside = document.body.appendChild(document.createElement('button'))
    const view = real()
    await ring(view)
    tray()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    outside.focus()
    await settle()
    expect(tray()).toBeNull()
  })

  it('con una confirmación encima, Escape cierra solo la confirmación y el segundo la bandeja', async () => {
    mount(NebulaConfirm, { attachTo: document.body, global: { stubs: { transition: false } } })
    const view = real()
    await ring(view)
    void confirm({ title: '¿Quitar?' })
    await settle()
    expect(tray()).not.toBeNull()
    expect(document.activeElement!.closest('[aria-modal="true"]')).not.toBeNull()
    await escape()
    await settle()
    expect(dialogNodes().filter((node) => node.getAttribute('aria-modal'))).toHaveLength(0)
    expect(document.activeElement).toBe(tray())
    await escape()
    expect(tray()).toBeNull()
  })

  it('dentro de un diálogo, Escape cierra la bandeja y deja el diálogo', async () => {
    const shown = ref(true)
    mount(
      defineComponent({
        setup: () => () =>
          h(NebulaDialog, { modelValue: shown.value, title: 'Caja', 'onUpdate:modelValue': (value: boolean) => (shown.value = value) }, () =>
            h(NebulaNotificationCenter),
          ),
      }),
      { attachTo: document.body, global: { stubs: { transition: false } } },
    )
    await settle()
    document.body.querySelector<HTMLElement>('.bell button')!.click()
    await settle()
    await escape()
    await settle()
    expect(tray()).toBeNull()
    expect(shown.value).toBe(true)
  })

  it('la bandeja toma su nivel del servicio y una ventana posterior queda encima', async () => {
    const view = real()
    await ring(view)
    expect(tray()!.style.zIndex).toContain('var(--z-layer-base) + 1')
    mount(NebulaDialog, { props: { modelValue: true, title: 'Después' }, attachTo: document.body })
    await flushPromises()
    const dialog = document.body.querySelector<HTMLElement>('[aria-label="Después"]')!.closest<HTMLElement>('[data-modal-layer]')!
    expect(dialog.style.zIndex).toBe('calc(var(--z-layer-base) + 11)')
  })
})
