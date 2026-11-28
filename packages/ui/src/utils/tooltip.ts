import { reactive, type Directive } from 'vue'

export const tip = reactive({ show: false, text: '', x: 0, y: 0, below: false })
let timer = 0
const open = (el: HTMLElement, text: string) => {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    const r = el.getBoundingClientRect()
    tip.text = text; tip.x = r.left + r.width / 2
    tip.below = r.top < 64
    tip.y = tip.below ? r.bottom + 10 : r.top - 10
    tip.show = true
  }, 320)
}
const close = () => { window.clearTimeout(timer); tip.show = false }

/** v-tooltip="'Texto'" — vidrio nivel 3, también al enfocar con teclado. */
export const vTooltip: Directive<HTMLElement, string> = {
  mounted(el, b) {
    ;(el as any)._tip = b.value
    el.addEventListener('mouseenter', () => open(el, (el as any)._tip))
    el.addEventListener('focus', () => open(el, (el as any)._tip))
    el.addEventListener('mouseleave', close); el.addEventListener('blur', close); el.addEventListener('pointerdown', close)
  },
  updated(el, b) { (el as any)._tip = b.value },
}
