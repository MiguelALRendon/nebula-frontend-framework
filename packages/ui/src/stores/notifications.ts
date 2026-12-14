import { reactive, type InjectionKey } from 'vue'
import type { NebulaTone } from '../utils/tones'

export interface NebulaNotification {
  id: number
  tone: NebulaTone
  title: string
  text?: string
  createdAt: number
  read: boolean
}

const NOTIFICATION_MAX = 100

export function createNotificationsStore() {
  const notifications = reactive<NebulaNotification[]>([])
  let sequence = 0

  function pushNotification(
    tone: NebulaTone,
    title: string,
    text?: string,
    { createdAt = Date.now(), read = false }: Partial<Pick<NebulaNotification, 'createdAt' | 'read'>> = {},
  ): void {
    notifications.unshift({ id: ++sequence, tone, title, text, createdAt, read })
    if (notifications.length > NOTIFICATION_MAX) notifications.pop()
  }

  function markRead(id: number): void {
    const found = notifications.find((item) => item.id === id)
    if (found) found.read = true
  }

  function markAllRead(): void {
    for (const item of notifications) item.read = true
  }

  function removeNotification(id: number): void {
    const index = notifications.findIndex((item) => item.id === id)
    if (index >= 0) notifications.splice(index, 1)
  }

  const unreadCount = (): number => notifications.filter((item) => !item.read).length

  function resetNotifications(): void {
    notifications.splice(0)
  }

  return { notifications, pushNotification, markRead, markAllRead, removeNotification, unreadCount, resetNotifications }
}

export type NotificationsStore = ReturnType<typeof createNotificationsStore>
export const NEBULA_NOTIFICATIONS: InjectionKey<NotificationsStore> = Symbol('nebula-notifications')
export const notificationsStore = createNotificationsStore()
export const { notifications, pushNotification, markRead, markAllRead, removeNotification, unreadCount, resetNotifications } = notificationsStore
