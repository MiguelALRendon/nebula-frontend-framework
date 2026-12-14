import assert from 'node:assert/strict'
import { After, Before, Given, Then, When } from '@cucumber/cucumber'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import NebulaNotificationCenter from '../../packages/ui/src/components/NebulaNotificationCenter.vue'
import { markRead, notifications, pushNotification, resetNotifications, unreadCount } from '../../packages/ui/src/stores/notifications'
import { dismiss, notify, toasts } from '../../packages/ui/src/stores/toasts'

interface InboxWorld {
  view?: VueWrapper
}

Before({ tags: '@bandeja' }, function () {
  resetNotifications()
})

After({ tags: '@bandeja' }, function (this: InboxWorld) {
  this.view?.unmount()
  for (const toast of [...toasts]) dismiss(toast.id)
  document.body.innerHTML = ''
})

Given('un historial de notificaciones vacío', function () {
  assert.equal(notifications.length, 0)
})

Given('un historial con {int} avisos', function (total: number) {
  for (let index = 1; index <= total; index += 1) pushNotification('info', `aviso ${index}`)
})

When('la persona abre la bandeja', async function (this: InboxWorld) {
  this.view = mount(NebulaNotificationCenter, { attachTo: document.body, global: { stubs: { teleport: true } } })
  await this.view.find('.bell button').trigger('click')
  await flushPromises()
})

When('marca todo como leído', async function (this: InboxWorld) {
  await this.view!.find('.all').trigger('click')
})

When('se marca como leído un aviso que no existe', function () {
  markRead(-1)
})

When('se notifica {string} y expira su toast', async function (title: string) {
  notify('error', title, undefined, 1)
  await new Promise((resolve) => setTimeout(resolve, 20))
})

When('se notifica {string} sin historial', function (title: string) {
  notify('info', title, undefined, 1, { history: false })
})

Then('la bandeja muestra {string}', function (this: InboxWorld, text: string) {
  assert.equal(this.view!.find('.empty').text(), text)
})

Then('el historial guarda {int} avisos y ya no está {string}', function (total: number, title: string) {
  assert.equal(notifications.length, total)
  assert.equal(
    notifications.some((item) => item.title === title),
    false,
  )
})

Then('quedan {int} avisos sin leer', function (total: number) {
  assert.equal(unreadCount(), total)
})

Then('quedan {int} avisos sin leer y la campana no tiene burbuja', function (this: InboxWorld, total: number) {
  assert.equal(unreadCount(), total)
  assert.equal(this.view!.find('.bubble').exists(), false)
})

Then('no queda ningún toast y el historial guarda {string}', function (title: string) {
  assert.equal(toasts.length, 0)
  assert.deepEqual(
    notifications.map((item) => item.title),
    [title],
  )
})

Then('el historial está vacío', function () {
  assert.equal(notifications.length, 0)
})
