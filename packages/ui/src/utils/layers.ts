import { computed, onScopeDispose, ref, shallowReactive, watch, type Ref } from 'vue'

export interface LayerOptions {
  onEscape?: () => void
  restoreFocus?: boolean
  within?: () => Element | null | undefined
}

interface Layer {
  level: number
  options: LayerOptions
  restoreFocus: boolean
  opener: HTMLElement | null
}

const escapes = (layer: Layer): (() => void) | undefined => layer.options.onEscape

const STRIDE = 10

const stack = shallowReactive<Layer[]>([])

export function closeTop(): boolean {
  const top = [...stack].reverse().find(escapes)
  top?.options.onEscape!()
  return !!top
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented) return
  if (closeTop()) event.preventDefault()
}

const unlisten = (): void => window.removeEventListener('keydown', onKeydown)

export function resetLayers(): void {
  stack.splice(0)
  unlisten()
}

function lostFocus({ options: { within } }: Layer): boolean {
  if (!within) return true
  const focused = document.activeElement
  return !focused || focused === document.body || !!within()?.contains(focused)
}

export function useLayer(open: Ref<boolean>, options: LayerOptions = {}) {
  const level = ref(0)
  let held: Layer | undefined

  function hold(): void {
    if (held) return
    level.value = stack.reduce((top, layer) => Math.max(top, layer.level), -1) + 1
    held = {
      level: level.value,
      options,
      restoreFocus: options.restoreFocus ?? true,
      opener: document.activeElement as HTMLElement | null,
    }
    stack.push(held)
    window.addEventListener('keydown', onKeydown)
  }

  function release(): void {
    const layer = held
    if (!layer) return
    held = undefined
    const index = stack.indexOf(layer)
    if (index < 0) return
    const covering = stack.slice(index + 1).find(escapes)
    stack.splice(index, 1)
    if (!stack.length) unlisten()
    if (!layer.restoreFocus) return
    if (covering) covering.opener = layer.opener
    else if (layer.opener?.isConnected && lostFocus(layer)) layer.opener.focus()
  }

  watch(open, (value) => (value ? hold() : release()), { immediate: true, flush: 'sync' })
  onScopeDispose(release)

  const zIndex = (offset = 0): string => `calc(var(--z-layer-base) + ${level.value * STRIDE + offset})`
  const isTop = computed(() => !stack.some((layer) => escapes(layer) && layer.level > level.value))
  const opener = (): HTMLElement | null => held?.opener ?? null
  return { zIndex, isTop, opener }
}
