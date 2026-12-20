import { pushNotification } from '@miguelalrendon/ui'
import { activity, activityMeta, userById } from '@/data/mock'

const UNREAD = new Set(['a1', 'a2'])

function seed(item: (typeof activity)[number]): void {
  const title = `${userById(item.user).name.split(' ')[0]} ${item.text} ${item.target}`
  pushNotification('info', title, activityMeta[item.type].label, { createdAt: new Date(item.date).getTime(), read: !UNREAD.has(item.id) })
}

activity.slice(0, 6).reverse().forEach(seed)
