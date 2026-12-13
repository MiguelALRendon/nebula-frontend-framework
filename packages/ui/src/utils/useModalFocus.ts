import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { tabStops, trapTab } from './trapTab'

const stack: { id: symbol; level: number }[] = []

export function useModalFocus(open: () => boolean, dialog: Ref<HTMLElement | undefined>, close: () => void) {
  const id = Symbol()
  const level = ref(0)
  let previous: HTMLElement | null = null
  let held = false

  function keepInside(event: KeyboardEvent, container: HTMLElement): void {
    const stops = tabStops(container, (element) => element.offsetParent !== null)
    const active = document.activeElement
    if (container.contains(active)) trapTab(event, stops, container)
    else if (stops.length > 0 && (!active || active === document.body || active === previous)) {
      stops[event.shiftKey ? stops.length - 1 : 0].focus()
      event.preventDefault()
    }
  }

  function onKey(event: KeyboardEvent): void {
    if (event.defaultPrevented || stack[stack.length - 1]?.id !== id) return
    if (event.key === 'Escape') {
      close()
      event.stopPropagation()
    } else if (event.key === 'Tab' && dialog.value) keepInside(event, dialog.value)
  }

  function hold(): void {
    held = true
    previous = document.activeElement as HTMLElement | null
    level.value = stack.reduce((top, entry) => Math.max(top, entry.level), -1) + 1
    stack.push({ id, level: level.value })
    document.addEventListener('keydown', onKey)
  }

  function release(): void {
    if (!held) return
    held = false
    stack.splice(
      stack.findIndex((entry) => entry.id === id),
      1,
    )
    document.removeEventListener('keydown', onKey)
    const active = document.activeElement
    const lost = !active || active === document.body || !!dialog.value?.contains(active)
    if (lost && previous?.isConnected) previous.focus()
    previous = null
  }

  watch(open, (value) => (value ? hold() : release()), { immediate: true })
  onBeforeUnmount(release)
  return { level }
}
