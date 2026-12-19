import { barKey } from './ganttDom'

const SVG_NS = 'http://www.w3.org/2000/svg'

export interface LinkSession {
  cancel(): void
}

export function beginLink(
  svg: SVGSVGElement,
  handle: Element,
  start: PointerEvent,
  done: (sourceKey: string, targetKey: string | null) => void,
): LinkSession | null {
  const source = barKey(handle)
  if (!source) return null
  const line = document.createElementNS(SVG_NS, 'line')
  const cx = handle.getAttribute('cx') as string
  const cy = handle.getAttribute('cy') as string
  line.setAttribute('class', 'link-preview')
  line.setAttribute('x1', cx)
  line.setAttribute('y1', cy)
  line.setAttribute('x2', cx)
  line.setAttribute('y2', cy)
  svg.appendChild(line)

  const move = (event: PointerEvent) => {
    const box = svg.getBoundingClientRect()
    line.setAttribute('x2', String(event.clientX - box.left))
    line.setAttribute('y2', String(event.clientY - box.top))
  }
  const finish = (event: PointerEvent) => {
    stop()
    done(source, barKey(document.elementFromPoint(event.clientX, event.clientY)))
  }
  const stop = () => {
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', finish)
    window.removeEventListener('pointercancel', interrupted)
    line.remove()
  }
  const interrupted = () => {
    stop()
    done(source, null)
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', finish)
  window.addEventListener('pointercancel', interrupted)
  move(start)
  return { cancel: stop }
}
