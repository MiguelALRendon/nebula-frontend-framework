import { nextTick } from 'vue'

export type MoveWay = 'up' | 'down'

export async function moveAndRefocus(move: () => boolean, way: MoveWay, buttonOf: (way: MoveWay) => HTMLButtonElement | null | undefined): Promise<void> {
  if (!move()) return
  await nextTick()
  const same = buttonOf(way)
  const target = same?.disabled ? buttonOf(way === 'up' ? 'down' : 'up') : same
  target?.focus()
}
