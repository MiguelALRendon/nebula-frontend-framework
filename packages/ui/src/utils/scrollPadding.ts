import { shallowReactive } from 'vue'

interface Reservation {
  previous: string
  heights: Map<symbol, number>
}

const reservations = new Map<HTMLElement, Reservation>()
const stack = shallowReactive(new Map<symbol, number>())

const total = (heights: number[]) => heights.reduce((sum, height) => sum + height, 0)

function apply(scroller: HTMLElement, { previous, heights }: Reservation) {
  const height = total([...heights.values()])
  scroller.style.scrollPaddingBottom = height > 0 ? `calc(${height}px + var(--sp-2))` : previous
}

export function reserveScrollPadding(scrollers: readonly HTMLElement[]) {
  const key = Symbol()
  stack.set(key, 0)
  for (const scroller of scrollers) {
    const reservation = reservations.get(scroller) ?? { previous: scroller.style.scrollPaddingBottom, heights: new Map<symbol, number>() }
    reservation.heights.set(key, 0)
    reservations.set(scroller, reservation)
  }
  return {
    below(): number {
      const entries = [...stack]
      return total(
        entries
          .slice(
            0,
            entries.findIndex(([other]) => other === key),
          )
          .map(([, height]) => height),
      )
    },
    update(height: number) {
      stack.set(key, height)
      for (const scroller of scrollers) {
        const reservation = reservations.get(scroller)
        if (!reservation?.heights.has(key)) continue
        reservation.heights.set(key, height)
        apply(scroller, reservation)
      }
    },
    release() {
      stack.delete(key)
      for (const scroller of scrollers) {
        const reservation = reservations.get(scroller)
        if (!reservation?.heights.delete(key)) continue
        apply(scroller, reservation)
        if (!reservation.heights.size) reservations.delete(scroller)
      }
    },
  }
}
