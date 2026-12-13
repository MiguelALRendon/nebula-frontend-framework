import { reactive, type Directive, type InjectionKey } from 'vue'

const OPEN_DELAY_MS = 320
const FLIP_BELOW_TOP_PX = 64
const GAP_PX = 10

export function createTooltipStore() {
  const tip = reactive({ show: false, text: '', x: 0, y: 0, below: false })
  const bound = new WeakMap<HTMLElement, { text: string; open: () => void }>()
  let timer = 0
  let owner: HTMLElement | null = null

  const close = () => {
    window.clearTimeout(timer)
    tip.show = false
    owner = null
  }

  function open(el: HTMLElement) {
    window.clearTimeout(timer)
    owner = el
    timer = window.setTimeout(() => {
      const r = el.getBoundingClientRect()
      tip.text = bound.get(el)!.text
      tip.x = r.left + r.width / 2
      tip.below = r.top < FLIP_BELOW_TOP_PX
      tip.y = tip.below ? r.bottom + GAP_PX : r.top - GAP_PX
      tip.show = true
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
      if (entry) entry.text = binding.value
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
