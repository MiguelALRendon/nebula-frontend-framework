import { shallowReactive, watch } from 'vue'

export function useChildCache<T extends { id: string; children?: T[] }>(nodes: () => T[]) {
  const loaded = shallowReactive(new Map<string, T[]>())
  const requests = new Map<string, Promise<T[]>>()

  const childrenOf = (node: T): T[] | undefined => node.children ?? loaded.get(node.id)

  function fetch(node: T, loader: (node: T) => Promise<T[]>): Promise<T[]> {
    const cached = requests.get(node.id)
    if (cached) return cached
    const request: Promise<T[]> = loader(node).then(
      (children) => {
        if (requests.get(node.id) === request) loaded.set(node.id, children)
        return children
      },
      (error: unknown) => {
        if (requests.get(node.id) === request) requests.delete(node.id)
        throw error
      },
    )
    requests.set(node.id, request)
    return request
  }

  function reset(): void {
    loaded.clear()
    requests.clear()
  }

  watch(nodes, reset, { flush: 'sync' })

  return { childrenOf, fetch }
}
