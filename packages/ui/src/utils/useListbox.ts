import { computed, nextTick, ref, toValue, type MaybeRefOrGetter, type Ref } from 'vue'

export interface ListboxLayer {
  open: Ref<boolean>
  show(): Promise<void>
  hide(refocus?: boolean): void
}

export interface ListboxOptions {
  input?: Ref<HTMLInputElement | null>
  disabled: () => boolean
  initial: () => number
  select: (index: number) => void
  onReveal?: (index: number) => void
  keepSelector?: string
  toggleSelector?: string
  refocusOnEscape?: boolean
}

export function useListbox(
  id: MaybeRefOrGetter<string>,
  count: () => number,
  layer: ListboxLayer,
  container: Ref<HTMLElement | null>,
  options: ListboxOptions,
) {
  const active = ref(-1)
  const optionId = (index: number): string => `${toValue(id)}-opt-${index}`
  const activeId = computed(() => (layer.open.value && active.value >= 0 ? optionId(active.value) : undefined))

  function reveal(): void {
    void nextTick(() => {
      container.value?.querySelector<HTMLElement>(`[id="${optionId(active.value)}"]`)?.scrollIntoView?.({ block: 'nearest' })
      options.onReveal?.(active.value)
    })
  }

  function move(delta: number): void {
    const total = count()
    if (total === 0) return
    const start = active.value < 0 && delta < 0 ? total : active.value
    active.value = (start + delta + total) % total
    reveal()
  }

  function jump(last: boolean): void {
    active.value = last ? count() - 1 : 0
    reveal()
  }

  function clamp(): void {
    if (active.value >= count()) active.value = count() - 1
  }

  async function openList(): Promise<void> {
    if (options.disabled() || layer.open.value) return
    await layer.show()
  }

  async function handleNavKey(event: KeyboardEvent): Promise<boolean> {
    const isOpen = layer.open.value
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (isOpen) move(event.key === 'ArrowDown' ? 1 : -1)
      else {
        await openList()
        active.value = options.initial()
      }
      return true
    }
    if (!isOpen) return false
    if (event.key === 'Enter') {
      event.preventDefault()
      if (active.value >= 0) options.select(active.value)
      return true
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      layer.hide(options.refocusOnEscape ?? false)
      return true
    }
    if ((event.key === 'Home' || event.key === 'End') && active.value >= 0) {
      event.preventDefault()
      jump(event.key === 'End')
      return true
    }
    return false
  }

  function onFieldClick(event: MouseEvent): void {
    const target = event.target as HTMLElement
    if (options.keepSelector && target.closest(options.keepSelector)) return
    options.input?.value?.focus()
    if (options.toggleSelector && target.closest(options.toggleSelector) && layer.open.value) layer.hide(false)
    else void openList()
  }

  return { active, optionId, activeId, move, jump, clamp, openList, handleNavKey, onFieldClick }
}
