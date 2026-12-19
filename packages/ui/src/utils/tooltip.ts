import { reactive, type Directive, type InjectionKey } from 'vue'

const OPEN_DELAY_MS = 320
const FLIP_BELOW_TOP_PX = 64
const GAP_PX = 10
export const TOOLTIP_ID = 'nebula-tooltip'

export function createTooltipStore() {
  const tip = reactive({ id: TOOLTIP_ID, show: false, text: '', x: 0, y: 0, below: false })
  const bound = new WeakMap<HTMLElement, { text: string; open: () => void }>()
  let timer = 0
  let owner: HTMLElement | null = null

  const onEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') close()
  }

  function close() {
    window.clearTimeout(timer)
    document.removeEventListener('keydown', onEscape)
    owner?.removeAttribute('aria-describedby')
    tip.show = false
    owner = null
  }

  function open(el: HTMLElement) {
    close()
    owner = el
    document.addEventListener('keydown', onEscape)
    timer = window.setTimeout(() => {
      const r = el.getBoundingClientRect()
      tip.text = bound.get(el)!.text
      tip.x = r.left + r.width / 2
      tip.below = r.top < FLIP_BELOW_TOP_PX
      tip.y = tip.below ? r.bottom + GAP_PX : r.top - GAP_PX
      tip.show = true
      el.setAttribute('aria-describedby', TOOLTIP_ID)
    }, OPEN_DELAY_MS)
  }

  const events = (el: HTMLElement, handler: () => void, method: 'addEventListener' | 'removeEventListener') => {
    el[method]('mouseenter', handler)
    el[method]('focus', handler)
    for (const type of ['mouseleave', 'blur', 'pointerdown']) el[method](type, close)
  }

  const directive: Directive<HTMLElement, string> = {
    mounted(el, binding) {
      const entry = { text: binding.value, open: () => open(el) }
      bound.set(el, entry)
      events(el, entry.open, 'addEventListener')
    },
    updated(el, binding) {
      const entry = bound.get(el)
      if (!entry) return
      entry.text = binding.value
      if (owner === el && tip.show) tip.text = binding.value
    },
    unmounted(el) {
      const entry = bound.get(el)
      if (!entry) return
      events(el, entry.open, 'removeEventListener')
      if (owner === el) close()
      bound.delete(el)
    },
  }

  return { tip, directive }
}

export type TooltipStore = ReturnType<typeof createTooltipStore>
export const NEBULA_TOOLTIP: InjectionKey<TooltipStore> = Symbol('nebula-tooltip')
export const tooltipStore = createTooltipStore()
export const tip = tooltipStore.tip
export const vTooltip = tooltipStore.directive
