/** Último punto de interacción: de ahí escalan menús y ventanas (DESIGN.md §8.3). */
export const lastPointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => { lastPointer.x = e.clientX; lastPointer.y = e.clientY }, true)
  window.addEventListener('keydown', (e) => {
    const el = document.activeElement as HTMLElement | null
    if ((e.key === 'Enter' || e.key === ' ') && el && el !== document.body) {
      const r = el.getBoundingClientRect(); lastPointer.x = r.left + r.width / 2; lastPointer.y = r.top + r.height / 2
    }
  }, true)
}
