export const lastPointer = { x: 0, y: 0 }
let tracked = false

export const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey

export function trackPointer(): void {
  if (tracked || typeof window === 'undefined') return
  tracked = true
  lastPointer.x = window.innerWidth / 2
  lastPointer.y = window.innerHeight / 2
  window.addEventListener(
    'pointerdown',
    (e) => {
      lastPointer.x = e.clientX
      lastPointer.y = e.clientY
    },
    true,
  )
  window.addEventListener(
    'keydown',
    (e) => {
      const el = document.activeElement as HTMLElement | null
      if ((e.key === 'Enter' || e.key === ' ') && el && el !== document.body) {
        const r = el.getBoundingClientRect()
        lastPointer.x = r.left + r.width / 2
        lastPointer.y = r.top + r.height / 2
      }
    },
    true,
  )
}
