import { onScopeDispose, watch, type Ref } from 'vue'
import { tabStops, trapTab } from './trapTab'
import { isVisible } from './visible'

export interface FocusTrapOptions {
  autoFocus?: boolean
  opener?: () => Element | null
}

export function useFocusTrap(container: Ref<HTMLElement | null | undefined>, active: Ref<boolean>, isTop: Ref<boolean>, options: FocusTrapOptions = {}): void {
  const stopsOf = (element: HTMLElement) => tabStops(element, isVisible)

  function onKeydown(event: KeyboardEvent): void {
    const element = container.value
    if (event.defaultPrevented || event.key !== 'Tab' || !element) return
    const focused = document.activeElement
    if (element.contains(focused)) return trapTab(event, stopsOf(element), element)
    const lost = !focused || focused === document.body || focused === options.opener?.()
    const stops = stopsOf(element)
    if (!isTop.value || !lost || !stops.length) return
    stops[event.shiftKey ? stops.length - 1 : 0].focus()
    event.preventDefault()
  }

  function takeFocus(element: HTMLElement): void {
    if (element.contains(document.activeElement)) return
    const [first] = stopsOf(element)
    if (first) return first.focus()
    element.setAttribute('tabindex', '-1')
    element.focus()
  }

  const unlisten = (): void => document.removeEventListener('keydown', onKeydown)

  watch(active, (value) => (value ? document.addEventListener('keydown', onKeydown) : unlisten()), { immediate: true, flush: 'sync' })

  watch(
    [container, active],
    ([element, isActive]) => {
      if (options.autoFocus !== false && element && isActive && isTop.value) takeFocus(element)
    },
    { immediate: true, flush: 'post' },
  )

  onScopeDispose(unlisten)
}
