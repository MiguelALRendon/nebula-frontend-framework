interface Reservation {
  previous: string
  heights: Map<symbol, number>
}

const reservations = new Map<HTMLElement, Reservation>()

function apply(scroller: HTMLElement, { previous, heights }: Reservation) {
  const height = Math.max(0, ...heights.values())
  scroller.style.scrollPaddingBottom = height > 0 ? `calc(${height}px + var(--sp-2))` : previous
}

export function reserveScrollPadding(scrollers: readonly HTMLElement[]) {
  const key = Symbol()
  for (const scroller of scrollers) {
    const reservation = reservations.get(scroller) ?? { previous: scroller.style.scrollPaddingBottom, heights: new Map<symbol, number>() }
    reservation.heights.set(key, 0)
    reservations.set(scroller, reservation)
  }
  return {
    update(height: number) {
      for (const scroller of scrollers) {
        const reservation = reservations.get(scroller)
        if (!reservation?.heights.has(key)) continue
        reservation.heights.set(key, height)
        apply(scroller, reservation)
      }
    },
    release() {
      for (const scroller of scrollers) {
        const reservation = reservations.get(scroller)
        if (!reservation?.heights.delete(key)) continue
        apply(scroller, reservation)
        if (!reservation.heights.size) reservations.delete(scroller)
      }
    },
  }
}
