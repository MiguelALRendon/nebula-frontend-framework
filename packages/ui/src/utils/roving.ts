const ARROWS = {
  horizontal: ['ArrowLeft', 'ArrowRight'],
  vertical: ['ArrowUp', 'ArrowDown'],
}

export function rovingTarget<T extends { id: string }>(list: T[], id: string, key: string, axis: keyof typeof ARROWS): T | undefined {
  const [previous, next] = ARROWS[axis]
  const at = list.findIndex((item) => item.id === id)
  if (key === next) return list[(at + 1) % list.length]
  if (key === previous) return list[(at - 1 + list.length) % list.length]
  if (key === 'Home') return list[0]
  if (key === 'End') return list[list.length - 1]
  return undefined
}
