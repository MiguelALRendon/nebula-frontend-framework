<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { menu, closeMenu, type MenuItem } from '../stores/menu'
import NIcon from './NIcon.vue'

const el = ref<HTMLElement>()
const style = ref<Record<string, string>>({})
const idx = ref(-1)
const enabled = () => menu.items.map((it, i) => (it.divider || it.disabled ? -1 : i)).filter((i) => i >= 0)

watch(() => menu.open, async (o) => {
  if (!o) { document.removeEventListener('pointerdown', away, true); return }
  style.value = { left: menu.x + 'px', top: menu.y + 'px', visibility: 'hidden' }
  await nextTick()
  const r = { width: el.value!.offsetWidth, height: Math.min(el.value!.scrollHeight, window.innerHeight - 24) }
  let x = menu.align === 'right' ? menu.x - r.width : menu.x
  let y = menu.y
  x = Math.max(12, Math.min(x, window.innerWidth - r.width - 12))
  if (y + r.height > window.innerHeight - 12) y = Math.max(12, Math.min(y - r.height, window.innerHeight - r.height - 12))
  style.value = { left: x + 'px', top: y + 'px', transformOrigin: `${menu.x - x}px ${menu.y - y}px` }
  idx.value = -1
  await nextTick()
  el.value?.focus()
  document.addEventListener('pointerdown', away, true)
})
onBeforeUnmount(() => document.removeEventListener('pointerdown', away, true))
function away(e: Event) { if (!el.value?.contains(e.target as Node)) closeMenu() }
function dismiss() { closeMenu(); menu.returnFocus?.focus?.() }
function run(it: MenuItem) { if (it.disabled || it.divider) return; dismiss(); it.action?.() }
function key(e: KeyboardEvent) {
  const en = enabled(); const pos = en.indexOf(idx.value)
  if (e.key === 'ArrowDown') { idx.value = en[(pos + 1) % en.length]; e.preventDefault() }
  else if (e.key === 'ArrowUp') { idx.value = en[(pos - 1 + en.length) % en.length]; e.preventDefault() }
  else if (e.key === 'Enter' && idx.value >= 0) { run(menu.items[idx.value]); e.preventDefault() }
  else if (e.key === 'Escape' || e.key === 'Tab') { dismiss(); e.preventDefault() }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="pop">
      <div v-if="menu.open" ref="el" class="glass gmenu" role="menu" tabindex="-1" :aria-label="menu.title || 'Menú'" :style="style" @keydown="key" @contextmenu.prevent>
        <div v-if="menu.title" class="mt">{{ menu.title }}</div>
        <template v-for="(it, i) in menu.items" :key="i">
          <hr v-if="it.divider" />
          <button v-else role="menuitem" class="mi" :class="{ danger: it.danger, act: idx === i }" :disabled="it.disabled" @pointerenter="idx = i" @click="run(it)">
            <NIcon v-if="it.icon" :name="it.icon" :size="17" />
            <span class="l">{{ it.label }}</span>
            <NIcon v-if="it.checked" name="check" :size="15" />
            <kbd v-if="it.hint">{{ it.hint }}</kbd>
          </button>
        </template>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.gmenu { position: fixed; z-index: 1000; min-width: 220px; max-width: 300px; padding: var(--sp-2); border-radius: var(--r-md); outline: 0; max-height: calc(100vh - 24px); overflow-y: auto; }
.mt { padding: 8px 14px 6px; font-size: var(--fs-xs); font-weight: var(--fw-bold); color: var(--text-3); text-transform: uppercase; letter-spacing: 0.06em; max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mi { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 14px; border-radius: var(--r-sm); font-size: var(--fs-md); text-align: left; color: var(--text); transition: background var(--dur-fast); }
.mi .n-icon { color: var(--text-2); }
.mi.act, .mi:hover:not(:disabled) { background: var(--glass-hover); }
.mi:active:not(:disabled) { background: var(--glass-hover); box-shadow: var(--inset); }
.mi.danger, .mi.danger .n-icon { color: var(--error-ic); }
.mi:disabled { opacity: 0.45; cursor: not-allowed; }
.l { flex: 1; }
kbd { font-family: var(--font-mono); font-size: var(--fs-xs); color: var(--text-3); }
hr { border: 0; height: 1px; background: var(--divider); margin: 6px 10px; }
</style>
