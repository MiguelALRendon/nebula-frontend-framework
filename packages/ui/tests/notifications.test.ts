import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createNotificationsStore,
  markAllRead,
  markRead,
  notifications,
  pushNotification,
  removeNotification,
  resetNotifications,
  unreadCount,
} from '../src/stores/notifications'

beforeEach(() => resetNotifications())

describe('historial de notificaciones', () => {
  it('marcar o quitar un id inexistente no falla ni cambia nada', () => {
    pushNotification('info', 'a')
    markRead(-1)
    removeNotification(-1)
    expect([notifications.length, unreadCount()]).toEqual([1, 1])
  })

  it('agrega al principio, sin leer y con la hora', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000)
    pushNotification('info', 'primero')
    pushNotification('error', 'segundo', 'detalle')
    expect(notifications.map((item) => item.title)).toEqual(['segundo', 'primero'])
    expect(notifications[0]).toMatchObject({ tone: 'error', text: 'detalle', createdAt: 1000, read: false })
    expect(notifications[0].id).not.toBe(notifications[1].id)
    vi.restoreAllMocks()
  })

  it('acepta la hora y el leído al agregar', () => {
    pushNotification('info', 'antigua', undefined, { createdAt: 5, read: true })
    expect(notifications[0]).toMatchObject({ createdAt: 5, read: true })
  })

  it('el aviso 101 desplaza al más antiguo', () => {
    for (let index = 1; index <= 101; index += 1) pushNotification('info', `n${index}`)
    expect(notifications).toHaveLength(100)
    expect([notifications[0].title, notifications[99].title]).toEqual(['n101', 'n2'])
  })

  it('leer, leer todo y quitar actualizan el contador', () => {
    for (const title of ['a', 'b', 'c']) pushNotification('success', title)
    markRead(notifications[0].id)
    expect(unreadCount()).toBe(2)
    removeNotification(notifications[1].id)
    expect(notifications.map((item) => item.title)).toEqual(['c', 'a'])
    markAllRead()
    expect(unreadCount()).toBe(0)
  })

  it('cada instancia guarda su propio historial', () => {
    const own = createNotificationsStore()
    own.pushNotification('info', 'solo aquí')
    expect([own.notifications.length, notifications.length]).toEqual([1, 0])
  })
})
