<script setup lang="ts">
import { inject, nextTick, onBeforeUnmount, ref, toRef, watch } from 'vue'
import { NEBULA_MENU, menuStore, type MenuItem } from '../stores/menu'
import NebulaIcon from './NebulaIcon.vue'
import { outsidePress, placeAtPoint, POINT_MARGIN } from '../utils/popoverLayer'
import { useI18n } from '../utils/i18n'
import { useLayer } from '../utils/layers'

const { menu, closeMenu } = inject(NEBULA_MENU, menuStore)
const i18n = useI18n()
const layer = useLayer(toRef(menu, 'open'), { restoreFocus: false, onEscape: dismiss })
const el = ref<HTMLElement>()
const style = ref<Record<string, string>>({})
const idx = ref(-1)
const enabled = () => menu.items.map((it, i) => (it.divider || it.disabled ? -1 : i)).filter((i) => i >= 0)

let turn = 0
const press = outsidePress((node) => !!el.value?.contains(node), closeMenu)
const stale = (mine: number) => mine !== turn || !menu.open || !el.value

watch(
  () => [menu.open, menu.x, menu.y],
  async () => {
    const mine = ++turn
    if (!menu.open) return press.unlisten()
    style.value = { left: menu.x + 'px', top: menu.y + 'px', visibility: 'hidden' }
    await nextTick()
    if (stale(mine)) return
    const r = { width: el.value!.offsetWidth, height: Math.min(el.value!.scrollHeight, window.innerHeight - POINT_MARGIN * 2) }
    const { x, y, maxHeight } = placeAtPoint(menu, r, { width: window.innerWidth, height: window.innerHeight }, menu.align === 'right')
    const pivot = menu.anchorTop !== undefined && y < menu.y ? menu.anchorTop : menu.y
    style.value = {
      left: x + 'px',
      top: y + 'px',
      transformOrigin: `${menu.x - x}px ${pivot - y}px`,
      ...(maxHeight === undefined ? {} : { maxHeight: maxHeight + 'px' }),
    }
    idx.value = -1
    await nextTick()
    if (stale(mine)) return
    el.value!.focus()
    press.listen()
  },
)
onBeforeUnmount(() => {
  turn++
  press.unlisten()
})
function dismiss() {
  closeMenu()
  menu.returnFocus?.focus?.()
}
function run(it: MenuItem) {
  if (it.disabled || it.divider) return
  dismiss()
  it.action?.()
}
const entry = (i: number) => el.value?.querySelector<HTMLElement>(`[data-index="${i}"]`)
function activate(i: number) {
  idx.value = i
  entry(i)?.focus()
}
function hover(i: number) {
  if (menu.items[i].disabled) return
  idx.value = i
  if (document.activeElement?.getAttribute('role') === 'menuitem') entry(i)?.focus()
}
function key(e: KeyboardEvent) {
  const en = enabled()
  const pos = en.indexOf(idx.value)
  if (e.key === 'ArrowDown') {
    activate(en[(pos + 1) % en.length])
    e.preventDefault()
  } else if (e.key === 'ArrowUp') {
    activate(en[(pos - 1 + en.length) % en.length])
    e.preventDefault()
  } else if (e.key === 'Enter' && idx.value >= 0) {
    run(menu.items[idx.value])
    e.preventDefault()
  } else if (e.key === 'Escape' || e.key === 'Tab') {
    dismiss()
    e.preventDefault()
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="pop">
      <div
        v-if="menu.open"
        ref="el"
        class="glass gmenu"
        role="menu"
        tabindex="-1"
        :aria-label="menu.title || i18n.t('nebula.glassmenu.label')"
        :style="[style, { zIndex: layer.zIndex(1) }]"
        @keydown="key"
        @contextmenu.prevent
      >
        <div v-if="menu.title" class="mt">{{ menu.title }}</div>
        <template v-for="(it, i) in menu.items" :key="i">
          <hr v-if="it.divider" />
          <button
            v-else
            role="menuitem"
            class="mi"
            :class="{ danger: it.danger, act: idx === i }"
            :disabled="it.disabled"
            :data-index="i"
            @pointermove="hover(i)"
            @click="run(it)"
          >
            <NebulaIcon v-if="it.icon" :name="it.icon" :size="17" />
            <span class="l">{{ it.label }}</span>
            <NebulaIcon v-if="it.checked" name="check" :size="15" />
            <kbd v-if="it.hint">{{ it.hint }}</kbd>
          </button>
        </template>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.gmenu {
  position: fixed;
  min-width: var(--menu-min-w);
  max-width: var(--menu-max-w);
  padding: var(--sp-2);
  border-radius: var(--r-md);
  outline: 0;
  max-height: calc(100vh - 2 * var(--menu-margin));
  overflow-y: auto;
}
.mt {
  padding: var(--sp-2) var(--sp-4) var(--sp-1);
  font-size: var(--fs-xs);
  font-weight: var(--fw-bold);
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  max-width: var(--menu-label-max);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mi {
  display: flex;
  align-items: center;
  gap: var(--sp-3);
  width: 100%;
  min-height: var(--h-option);
  padding: var(--sp-2) var(--sp-4);
  border-radius: var(--r-sm);
  font-size: var(--fs-md);
  text-align: left;
  color: var(--text);
  transition: background var(--dur-fast);
}
.mi .n-icon {
  color: var(--text-2);
}
.mi:focus-visible {
  outline-offset: calc(var(--focus-w) * -1);
}
.mi.act {
  background: var(--glass-hover);
}
.mi:active:not(:disabled) {
  background: var(--glass-hover);
  box-shadow: var(--inset);
}
.mi.danger,
.mi.danger .n-icon {
  color: var(--error-ic);
}
.mi:disabled {
  opacity: var(--op-disabled-item);
  cursor: not-allowed;
}
.l {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
kbd {
  font-family: var(--font-mono);
  font-size: var(--fs-xs);
  color: var(--text-3);
}
hr {
  border: 0;
  height: 1px;
  background: var(--divider);
  margin: var(--sp-2) var(--sp-3);
}
</style>
