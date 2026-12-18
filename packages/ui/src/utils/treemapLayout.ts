import { isFiniteNumber, MIN_POSITIVE, warnChart } from './chartScale'
import type { ChartNode } from './chartTypes'

export interface TreemapRect {
  node: ChartNode
  depth: number
  x: number
  y: number
  width: number
  height: number
}

interface Weighted {
  node: ChartNode
  area: number
}

export const MAX_TREEMAP_DEPTH = 12

export const usable = (node: ChartNode) => isFiniteNumber(node?.value) && node.value >= MIN_POSITIVE

function worst(areas: number[], side: number): number {
  const sum = areas.reduce((total, area) => total + area, 0)
  return Math.max((side * side * Math.max(...areas)) / (sum * sum), (sum * sum) / (side * side * Math.min(...areas)))
}

function place(nodes: ChartNode[], box: { x: number; y: number; width: number; height: number }, depth: number, pad: number, out: TreemapRect[]): void {
  const items = nodes.filter(usable).sort((a, b) => b.value - a.value)
  if (items.length === 0 || box.width <= 0 || box.height <= 0) return
  const scale = (box.width * box.height) / items.reduce((total, node) => total + node.value, 0)
  let rest: Weighted[] = items.map((node) => ({ node, area: node.value * scale }))
  let { x, y, width, height } = box
  while (rest.length > 0 && width > 0 && height > 0) {
    const side = Math.min(width, height)
    const row = [rest[0]]
    while (
      row.length < rest.length &&
      worst(
        [...row, rest[row.length]].map((entry) => entry.area),
        side,
      ) <=
        worst(
          row.map((entry) => entry.area),
          side,
        )
    ) {
      row.push(rest[row.length])
    }
    rest = rest.slice(row.length)
    const total = row.reduce((sum, entry) => sum + entry.area, 0)
    const wide = width >= height
    const thickness = wide ? total / height : total / width
    let offset = wide ? y : x
    for (const entry of row) {
      const length = entry.area / thickness
      const rect = wide ? { x, y: offset, width: thickness, height: length } : { x: offset, y, width: length, height: thickness }
      offset += length
      out.push({ node: entry.node, depth, ...rect })
      const inner = { x: rect.x + pad, y: rect.y + pad, width: rect.width - 2 * pad, height: rect.height - 2 * pad }
      if (!Array.isArray(entry.node.children) || entry.node.children.length === 0) continue
      if (depth + 1 >= MAX_TREEMAP_DEPTH) warnChart(`la jerarquía del treemap supera ${MAX_TREEMAP_DEPTH} niveles y se recorta`)
      else place(entry.node.children, inner, depth + 1, pad, out)
    }
    if (wide) {
      x += thickness
      width -= thickness
    } else {
      y += thickness
      height -= thickness
    }
  }
}

export function squarify(nodes: readonly ChartNode[], width: number, height: number, pad = 0): TreemapRect[] {
  const out: TreemapRect[] = []
  if (!isFiniteNumber(width) || !isFiniteNumber(height) || width <= 0 || height <= 0 || !Array.isArray(nodes)) return out
  place([...nodes], { x: 0, y: 0, width, height }, 0, Math.max(0, isFiniteNumber(pad) ? pad : 0), out)
  return out
}
