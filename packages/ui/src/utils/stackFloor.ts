export function stackFloor(element: Element): number {
  let floor = 0
  for (let node = element.parentElement; node; node = node.parentElement) floor = Math.max(floor, Number(getComputedStyle(node).zIndex) || 0)
  return floor
}
