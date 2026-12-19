import type { GanttItem } from './ganttModel'

const SVG_NS = 'http://www.w3.org/2000/svg'

export interface DecorateOptions {
  items: ReadonlyMap<string, GanttItem>
  label: (item: GanttItem) => string
  active: string | null
  selected: string | null
  readonly: boolean
  handleRadius: number
}

export function stripEngineExtras(container: HTMLElement): void {
  container.querySelectorAll('animate, .extras, .popup-wrapper').forEach((node) => node.remove())
}

export const barWrappers = (container: ParentNode): SVGGElement[] => [...container.querySelectorAll<SVGGElement>('.bar-wrapper')]

const number = (element: Element, name: string): number => Number.parseFloat(element.getAttribute(name) ?? '') || 0

function addHitArea(wrapper: SVGGElement, bar: Element, size: number): void {
  const width = number(bar, 'width')
  if (width >= size) return
  const area = document.createElementNS(SVG_NS, 'rect')
  area.setAttribute('class', 'hit-area')
  area.setAttribute('x', String(number(bar, 'x') + width / 2 - size / 2))
  area.setAttribute('y', String(number(bar, 'y')))
  area.setAttribute('width', String(size))
  area.setAttribute('height', String(number(bar, 'height')))
  wrapper.prepend(area)
}

function addLinkHandle(wrapper: SVGGElement, bar: Element, radius: number): void {
  const handle = document.createElementNS(SVG_NS, 'circle')
  handle.setAttribute('class', 'link-handle')
  handle.setAttribute('aria-hidden', 'true')
  handle.setAttribute('cx', String(number(bar, 'x') + number(bar, 'width')))
  handle.setAttribute('cy', String(number(bar, 'y') + number(bar, 'height')))
  handle.setAttribute('r', String(radius))
  handle.addEventListener('mousedown', (event) => event.stopPropagation())
  wrapper.appendChild(handle)
}

export function decorateBars(container: HTMLElement, options: DecorateOptions): string | null {
  stripEngineExtras(container)
  container.querySelectorAll('.link-handle, .hit-area').forEach((node) => node.remove())
  const wrappers = barWrappers(container).filter((wrapper) => options.items.has(wrapper.dataset.id ?? ''))
  const active = wrappers.find((wrapper) => wrapper.dataset.id === options.active) ?? wrappers[0]
  for (const wrapper of wrappers) {
    const key = wrapper.dataset.id as string
    wrapper.setAttribute('role', 'button')
    wrapper.setAttribute('tabindex', wrapper === active ? '0' : '-1')
    wrapper.setAttribute('aria-label', options.label(options.items.get(key) as GanttItem))
    wrapper.classList.toggle('is-selected', key === options.selected)
    if (key === options.selected) wrapper.setAttribute('aria-current', 'true')
    else wrapper.removeAttribute('aria-current')
    const bar = wrapper.querySelector('.bar')
    if (!bar) continue
    addHitArea(wrapper, bar, options.handleRadius * 2)
    if (!options.readonly) addLinkHandle(wrapper, bar, options.handleRadius)
  }
  if (wrappers.length === 0) container.setAttribute('tabindex', '0')
  else container.removeAttribute('tabindex')
  return active ? (active.dataset.id as string) : null
}

export function barKey(target: EventTarget | null): string | null {
  return target instanceof Element ? (target.closest<SVGGElement>('.bar-wrapper')?.dataset.id ?? null) : null
}

export function rove(container: ParentNode, key: string): void {
  for (const wrapper of barWrappers(container)) wrapper.setAttribute('tabindex', wrapper.dataset.id === key ? '0' : '-1')
}
