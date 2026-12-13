<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { NIcon, NButton, openMenu, vTooltip } from '@nebula/ui'
import { ws, activate, closeTab, toggleGroup, childrenOf, visibleTabs, closeOthers, closeRight } from '@/stores/workspace'

const roots = computed(() => ws.tabs.filter((t) => !t.parent))
const strip = ref<HTMLElement>()
const vis = computed(() => visibleTabs())
const idx = computed(() => vis.value.findIndex((t) => t.id === ws.active))
const step = (n: number) => {
  const t = vis.value[idx.value + n]
  if (t) activate(t.id)
}
function allTabs(e: MouseEvent) {
  const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
  openMenu(
    ws.tabs.map((t) => ({ label: (t.parent ? '↳ ' : '') + t.title, icon: t.icon, checked: t.id === ws.active, action: () => activate(t.id) })),
    r.right,
    r.bottom + 8,
    { align: 'right', title: `${ws.tabs.length} pestañas abiertas` },
  )
}
function wheel(e: WheelEvent) {
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    strip.value!.scrollBy({ left: e.deltaY })
    e.preventDefault()
  }
}
function tabMenu(id: string) {
  const t = ws.tabs.find((x) => x.id === id)!
  const kids = childrenOf(id).length
  return {
    title: t.title,
    items: [
      { label: 'Activar', icon: 'eye' as const, action: () => activate(id) },
      ...(kids ? [{ label: ws.collapsed[id] ? 'Mostrar detalles' : 'Colapsar detalles', icon: 'collapse' as const, action: () => toggleGroup(id) }] : []),
      { divider: true },
      { label: 'Cerrar', icon: 'close' as const, disabled: id === 'home', action: () => closeTab(id) },
      { label: 'Cerrar las demás', icon: 'minus' as const, action: () => closeOthers(id) },
      { label: 'Cerrar las de la derecha', icon: 'right' as const, action: () => closeRight(id) },
    ],
  }
}
const ind = ref({ left: 0, width: 0, ready: false })

function measure() {
  const el = strip.value?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(ws.active)}"]`)
  if (!el || !strip.value) return
  const a = el.getBoundingClientRect(),
    b = strip.value.getBoundingClientRect()
  ind.value = { left: a.left - b.left + strip.value.scrollLeft, width: a.width, ready: true }
  const st = strip.value
  if (a.left < b.left + 8) st.scrollBy({ left: a.left - b.left - 16, behavior: 'smooth' })
  else if (a.right > b.right - 8) st.scrollBy({ left: a.right - b.right + 16, behavior: 'smooth' })
}
const after = () => nextTick(measure)
watch(
  () => [ws.active, ws.tabs.length, JSON.stringify(ws.collapsed)],
  () => {
    after()
    window.setTimeout(measure, 380)
  },
  { flush: 'post' },
)
let ro: ResizeObserver
onMounted(() => {
  measure()
  ro = new ResizeObserver(measure)
  ro.observe(strip.value!)
  document.fonts?.ready.then(measure)
})
onBeforeUnmount(() => ro?.disconnect())

const liquidStyle = computed(() => {
  const fwd = ws.order >= 0
  return {
    transform: `translateX(${ind.value.left}px)`,
    width: ind.value.width + 'px',
    opacity: ind.value.ready ? 1 : 0,
    transition: `transform ${fwd ? 560 : 260}ms var(--ease-spring), width ${fwd ? 260 : 560}ms var(--ease-spring), opacity 150ms`,
  }
})
function key(e: KeyboardEvent, id: string) {
  const vis = [...strip.value!.querySelectorAll<HTMLElement>('[role=tab]')]
  const i = vis.findIndex((x) => x.dataset.tab === id)
  const n = e.key === 'ArrowRight' ? vis[i + 1] : e.key === 'ArrowLeft' ? vis[i - 1] : null
  if (n) {
    n.focus()
    activate(n.dataset.tab!)
    e.preventDefault()
  }
}
</script>

<template>
  <div class="tabs-wrap">
    <NButton class="nav" icon="left" variant="bordered" size="sm" label="Pestaña anterior" :disabled="idx <= 0" @click="step(-1)" />
    <div ref="strip" class="strip" role="tablist" aria-label="Pestañas del espacio de trabajo" @wheel="wheel">
      <span class="liquid" :style="liquidStyle" aria-hidden="true" />
      <div v-for="r in roots" :key="r.id" class="pod" :class="{ grouped: childrenOf(r.id).length }">
        <div
          class="tab"
          :class="{ on: ws.active === r.id }"
          :data-tab="r.id"
          role="tab"
          :aria-selected="ws.active === r.id"
          tabindex="0"
          @click="activate(r.id)"
          @keydown.enter="activate(r.id)"
          @keydown="key($event, r.id)"
          @auxclick.middle.prevent="closeTab(r.id)"
          v-ctx="() => tabMenu(r.id)"
        >
          <NIcon :name="r.icon" :size="17" :filled="ws.active === r.id" />
          <span class="tt">{{ r.title }}</span>
          <button v-if="r.id !== 'home'" class="x" :aria-label="`Cerrar ${r.title}`" tabindex="-1" @click.stop="closeTab(r.id)"
            ><NIcon name="close" :size="13" :stroke="3"
          /></button>
        </div>
        <template v-if="childrenOf(r.id).length">
          <button
            class="gt"
            :aria-expanded="!ws.collapsed[r.id]"
            :aria-label="ws.collapsed[r.id] ? `Mostrar ${childrenOf(r.id).length} detalles abiertos` : 'Colapsar grupo de detalles'"
            v-tooltip="ws.collapsed[r.id] ? `${childrenOf(r.id).length} detalles abiertos` : 'Colapsar detalles'"
            @click="toggleGroup(r.id)"
          >
            <span v-if="ws.collapsed[r.id]" class="count">{{ childrenOf(r.id).length }}</span>
            <NIcon v-else name="left" :size="15" :stroke="3" />
          </button>
          <TransitionGroup name="tabin">
            <div
              v-for="c in !ws.collapsed[r.id] ? childrenOf(r.id) : []"
              :key="c.id"
              class="tab child"
              :class="{ on: ws.active === c.id }"
              :data-tab="c.id"
              role="tab"
              :aria-selected="ws.active === c.id"
              tabindex="0"
              @click="activate(c.id)"
              @keydown.enter="activate(c.id)"
              @keydown="key($event, c.id)"
              @auxclick.middle.prevent="closeTab(c.id)"
              v-ctx="() => tabMenu(c.id)"
            >
              <NIcon :name="c.icon" :size="16" :filled="ws.active === c.id" />
              <span class="tt">{{ c.title }}</span>
              <button class="x" :aria-label="`Cerrar ${c.title}`" tabindex="-1" @click.stop="closeTab(c.id)"
                ><NIcon name="close" :size="13" :stroke="3"
              /></button>
            </div>
          </TransitionGroup>
        </template>
      </div>
    </div>
    <NButton class="nav" icon="right" variant="bordered" size="sm" label="Pestaña siguiente" :disabled="idx >= vis.length - 1" @click="step(1)" />
    <NButton icon="updown" variant="bordered" size="sm" :label="`Todas las pestañas (${ws.tabs.length})`" v-tooltip="'Todas las pestañas'" @click="allTabs" />
  </div>
</template>

<style scoped>
.tabs-wrap {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: var(--sp-2);
}
.strip {
  flex: 1;
  min-width: 0;
}
.strip {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--inset);
  overflow-x: auto;
  scrollbar-width: none;
}
.strip::-webkit-scrollbar {
  display: none;
}
.liquid {
  position: absolute;
  left: 0;
  top: 6px;
  bottom: 6px;
  border-radius: var(--r-pill);
  background: var(--surface);
  box-shadow: var(--elev-2);
  pointer-events: none;
  z-index: 0;
}
.liquid::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--primary-tint);
}
.pod {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 2px;
  flex: none;
  border-radius: var(--r-pill);
}
.pod.grouped {
  padding: 0 3px 0 0;
  background: color-mix(in srgb, var(--primary) 14%, transparent);
}
.tab {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--h-control-sm);
  padding: 0 10px 0 16px;
  border-radius: var(--r-pill);
  font-weight: var(--fw-medium);
  font-size: var(--fs-sm);
  color: var(--text-2);
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
  transition: color var(--dur);
  max-width: 240px;
}
.tab:hover {
  color: var(--text);
}
.tab.on {
  color: var(--s-700);
}
[data-theme='dark'] .tab.on {
  color: var(--p-300);
}
.tab:focus-visible {
  outline-offset: -2px;
}
.tt {
  overflow: hidden;
  text-overflow: ellipsis;
}
.child {
  padding-left: 14px;
  position: relative;
}
.child::before {
  content: '';
  width: 8px;
  height: 8px;
  border-left: 2px solid var(--primary-lo);
  border-bottom: 2px solid var(--primary-lo);
  border-bottom-left-radius: var(--sp-1);
  margin-right: -2px;
  opacity: 0.7;
  align-self: flex-start;
  margin-top: 8px;
}
.x {
  flex: none;
  width: var(--tap);
  height: var(--tap);
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--text-3);
  transition:
    background var(--dur-fast),
    color var(--dur-fast);
}
.x:hover {
  background: var(--glass-hover);
  color: var(--error-ic);
}
.gt {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: var(--s-600);
  box-shadow: var(--elev-1);
  background: var(--surface);
  transition:
    transform var(--dur-spring) var(--ease-spring),
    box-shadow var(--dur);
  margin: 0 2px;
}
[data-theme='dark'] .gt {
  color: var(--p-300);
}
.gt:hover {
  box-shadow: var(--elev-2);
}
.gt:active {
  box-shadow: var(--inset);
  transform: scale(0.92);
}
.count {
  font-size: var(--fs-xs);
  font-weight: var(--fw-heavy);
  animation: pop var(--dur-settle) var(--ease-spring);
}
.tabin-enter-active {
  transition: all 520ms var(--ease-spring);
}
.tabin-leave-active {
  transition: all 220ms var(--ease-soft);
}
.tabin-enter-from,
.tabin-leave-to {
  opacity: 0;
  transform: scale(0.7);
  max-width: 0;
  padding-inline: 0;
}
@media (max-width: 720px) {
  .tab {
    height: 42px;
    max-width: 170px;
  }
  .x {
    width: 26px;
    height: 26px;
  }
}
@media (max-width: 480px) {
  .strip .pod:not(:has(.tab.on)),
  .strip .pod:has(.tab.on) .tab:not(.on) {
    display: none;
  }
  .strip .pod {
    flex: 1;
    min-width: 0;
  }
  .strip .tab {
    flex: 1;
    min-width: 0;
    max-width: none;
    justify-content: center;
  }
  .tabs-wrap > .nav,
  .strip .gt,
  .strip .child::before {
    display: none;
  }
}
</style>
