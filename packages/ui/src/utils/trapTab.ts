const FOCUSABLE = 'a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])'

export function tabStops(container: HTMLElement, visible: (element: HTMLElement) => boolean = () => true): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((element) => element.tabIndex >= 0 && visible(element))
}

export function trapTab(event: KeyboardEvent, stops: HTMLElement[], container?: HTMLElement): void {
  if (event.key !== 'Tab' || stops.length === 0) return
  const first = stops[0]
  const last = stops[stops.length - 1]
  const active = document.activeElement
  const outside = active === container
  if (event.shiftKey && (outside || active === first)) {
    last.focus()
    event.preventDefault()
  } else if (!event.shiftKey && (outside || active === last)) {
    first.focus()
    event.preventDefault()
  }
}
