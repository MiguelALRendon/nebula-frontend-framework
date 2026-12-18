import { computed, nextTick, ref } from 'vue'

type Mover = (at: number, last: number, steps: RovingSteps) => number

export interface RovingSteps {
  across: number
  down: number
}

export type RovingNeighbor = (id: string, key: string) => string | undefined

const UNIT_STEPS: RovingSteps = { across: 1, down: 1 }

const MOVES: Record<string, Mover> = {
  ArrowRight: (at, last, { across }) => Math.min(at + across, last),
  ArrowDown: (at, last, { down }) => Math.min(at + down, last),
  ArrowLeft: (at, _, { across }) => Math.max(at - across, 0),
  ArrowUp: (at, _, { down }) => Math.max(at - down, 0),
  Home: () => 0,
  End: (_, last) => last,
}

export function useRovingMarks(ids: () => string[], steps: () => RovingSteps = () => UNIT_STEPS, neighbor?: RovingNeighbor) {
  const root = ref<HTMLElement | null>(null)
  const focused = ref<string | null>(null)
  const tabbable = computed(() => {
    const list = ids()
    return focused.value !== null && list.includes(focused.value) ? focused.value : (list[0] ?? null)
  })

  function onKeydown(event: KeyboardEvent): void {
    const list = ids()
    const move = MOVES[event.key]
    if (!move || list.length === 0) return
    event.preventDefault()
    const current = tabbable.value ?? ''
    const target = neighbor?.(current, event.key) ?? list[move(Math.max(0, list.indexOf(current)), list.length - 1, steps())]
    focused.value = target
    void nextTick(() => root.value?.querySelector<HTMLElement>(`[data-mark="${target}"]`)?.focus())
  }

  const onFocus = (id: string) => (focused.value = id)

  return { root, focused, tabbable, onKeydown, onFocus }
}

export function useActiveMark<K extends string | number = string>(roving: Pick<ReturnType<typeof useRovingMarks>, 'onKeydown' | 'onFocus'>) {
  const active = ref<K | null>(null)
  const release = () => (active.value = null)
  const onFocus = (id: string, key?: K) => {
    roving.onFocus(id)
    active.value = key ?? (id as K)
  }
  const onKey = (event: KeyboardEvent, choose: () => void) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose()
    } else if (event.key === 'Escape') release()
    else roving.onKeydown(event)
  }
  return { active, release, onFocus, onKey }
}
